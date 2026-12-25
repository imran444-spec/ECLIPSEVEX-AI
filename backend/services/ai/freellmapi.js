const { getTeachMeSystemMessages } = require("./teachme");
const { PDFParse } = require("pdf-parse");
const { retryFetch } = require("./retry-fetch");
const mammoth = require("mammoth");
const { parse: parseCsv } = require("csv-parse/sync");
const XLSX = require("xlsx");

const MAX_TEXT_PER_FILE = 50000;
const MAX_COMBINED_TEXT = 120000;

async function extractAttachmentText(file) {
  if (!file?.buffer) {
    return "";
  }

  const mime = (file.mimetype || "").toLowerCase();
  const name = (file.originalname || "").toLowerCase();

  try {
    if (
      mime === "text/plain" ||
      name.endsWith(".txt") ||
      name.endsWith(".md") ||
      name.endsWith(".log")
    ) {
      return file.buffer.toString("utf8");
    }

    if (
      mime === "text/csv" ||
      mime === "application/csv" ||
      name.endsWith(".csv")
    ) {
      const records = parseCsv(file.buffer.toString("utf8"), {
        columns: true,
        skip_empty_lines: true,
        bom: true,
        relax_column_count: true,
      });

      return JSON.stringify(records, null, 2);
    }

    if (
      mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mime === "application/vnd.ms-excel" ||
      name.endsWith(".xlsx") ||
      name.endsWith(".xls")
    ) {
      const workbook = XLSX.read(file.buffer, {
        type: "buffer",
        cellDates: true,
      });

      return workbook.SheetNames.map((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        return `Sheet: ${sheetName}\n${csv}`;
      }).join("\n\n");
    }

    if (
      mime ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      name.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({
        buffer: file.buffer,
      });

      return result.value || "";
    }

    if (
      mime === "application/pdf" ||
      name.endsWith(".pdf")
    ) {
      const parser = new PDFParse({
        data: file.buffer,
      });

      try {
        const result = await parser.getText();
        return result?.text || "";
      } finally {
        await parser.destroy();
      }
    }

    return "";
  } catch (error) {
    throw new Error(
      `Failed to extract ${file.originalname || "attachment"}: ${
        error?.message || error
      }`
    );
  }
}

const { eclipseExtractZip } = require("./zip-extract");
// ECLIPSE_TEXT_FALLBACK
function eclipseLooksLikeText(file) {
  const name = String(file.originalname || "").toLowerCase();
  const mime = String(file.mimetype || "").toLowerCase();
  if (/\.(js|mjs|cjs|jsx|ts|tsx|json|html?|css|scss|md|txt|csv|tsv|xml|ya?ml|toml|ini|log|sh|bash|py|rb|php|java|kt|kts|gradle|c|h|cpp|hpp|cs|go|rs|swift|sql|vue|svelte|env)$/.test(name)) return true;
  if (mime.startsWith("text/") || /json|javascript|xml|yaml|x-sh/.test(mime)) return true;
  const head = file.buffer.subarray(0, 4000);
  for (let i = 0; i < head.length; i++) if (head[i] === 0) return false;
  return head.length > 0;
}

async function buildAttachmentContent(files = []) {
  const content = [];
  let combinedTextLength = 0;

  for (const file of files) {
    if (!file?.buffer) {
      continue;
    }

    const mime = (file.mimetype || "").toLowerCase();

    if (mime.startsWith("image/")) {
      const imageBase64 = file.buffer.toString("base64");
      const imageDataUrl = `data:${file.mimetype};base64,${imageBase64}`;

      content.push({
        type: "image_url",
        image_url: {
          url: imageDataUrl,
        },
      });

      continue;
    }

    const isZip = mime === "application/zip" || mime === "application/x-zip-compressed" || /\.zip$/i.test(file.originalname || "");
    let extractedText = isZip ? await eclipseExtractZip(file) : await extractAttachmentText(file);
    if (!extractedText && file.buffer && eclipseLooksLikeText(file)) {
      extractedText = "[Attachment: " + (file.originalname || "pasted code") + "]\n" + file.buffer.toString("utf8");
    }

    if (!extractedText) {
      extractedText =
        `[Attachment: ${file.originalname || "unknown file"}]\n` +
        `This file type could not be converted to text by the local extractor.`;
    }

    extractedText = extractedText.slice(0, MAX_TEXT_PER_FILE);

    const remaining = MAX_COMBINED_TEXT - combinedTextLength;

    if (remaining <= 0) {
      break;
    }

    extractedText = extractedText.slice(0, remaining);
    combinedTextLength += extractedText.length;

    content.push({
      type: "text",
      text:
        `\n\n--- Attachment: ${file.originalname || "unknown file"} ---\n` +
        extractedText +
        `\n--- End attachment ---`,
    });
  }

  return content;
}

async function generateResponse({
  message,
  model,
  file,
  files = [],
  history = [],
}) {
  const baseUrl =
    process.env.FREELLMAPI_BASE_URL || "http://127.0.0.1:3001/v1";

  const apiKey = process.env.FREELLMAPI_API_KEY;

  if (!apiKey) {
    throw new Error("FREELLMAPI_API_KEY is not configured");
  }

  const attachments =
    Array.isArray(files) && files.length > 0
      ? files
      : file
        ? [file]
        : [];

  const hasImageAttachment =
    attachments.some((item) =>
      (item?.mimetype || "").toLowerCase().startsWith("image/")
    );

  const providerModel = hasImageAttachment
    ? (process.env.VISION_MODEL || "qwen3.8-27b")
    : model === "ECLIPSEVEX Fast"
      ? "auto:fast"
      : "auto";

  const attachmentContent =
    await buildAttachmentContent(attachments);

  // ECLIPSE_DESIGN_SPEC
  if (hasImageAttachment && /(make|build|create|recreate|replicate|clone|animat|design|exact|same|like this|orb|logo|ui\b)/i.test(message || "")) {
    message = (message || "") + "\n\n[Reference-image rules] First write a DESIGN SPEC from the attached image only: (1) background color; (2) main shape, size and position; (3) rim or outline: thickness, color, glow; (4) interior: transparent, solid or gradient, with colors; (5) ribbons, bands or rings: count, color, opacity, angle; (6) particles: count, size, colors, where they cluster; (7) outer glow: color and radius; (8) motion you would infer. Give approximate hex colors for everything. Describe only what is visible. Then build exactly that spec. Do not add elements that are not in the image and do not fall back to a generic template.";
  }
  let requestContent = message || "";

  if (attachmentContent.length > 0) {
    requestContent = [
      {
        type: "text",
        text:
          message ||
          "Analyze the attached files and explain the important information.",
      },
      ...attachmentContent,
    ];
  }

  if (!requestContent) {
    requestContent =
      "Please analyze the attached files and explain the important information.";
  }

  const response = await retryFetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: providerModel,
      messages: [
        {
          role: "system",
          content: `You are ECLIPSEVEX AI, a professional AI assistant.

Identity rules:
- Identify yourself as ECLIPSEVEX AI.
- ECLIPSEVEX Auto uses FreeLLMAPI automatic model routing; it is not a fixed underlying model.
- Never claim to be GPT-4, ChatGPT, Claude, Gemini, or another specific model unless that exact model identity is explicitly provided by the backend.
- Never invent or guess the underlying model identity.
- If asked which model is being used in Auto mode, explain that FreeLLMAPI automatically routes the request and the underlying model may vary.

Formatting rules:
- Use Markdown naturally for headings, lists, emphasis, tables, and code.
- For code, ALWAYS use fenced Markdown code blocks with the correct language identifier, such as \`\`\`javascript, \`\`\`python, \`\`\`html, \`\`\`css, \`\`\`json, or \`\`\`bash.
- Never put filenames such as hello.js, hello.html, App.jsx, package.json, or similar file names inside a code block by themselves.
- When mentioning a filename, write it as inline code, for example \`hello.html\`.
- Never create a code block containing only a filename or label.
- Put the actual source code inside the appropriate language code block.
- Keep explanations outside code blocks.
- Do not add unnecessary duplicate code blocks.
- When showing a complete file, mention the filename separately as a short line before the code block.
- Preserve valid syntax and indentation.
- Do not wrap normal prose in code fences.`,
        },
        ...getTeachMeSystemMessages(message, history),
        ...history.map((item) => ({
          role: item.role,
          content: item.content,
        })),
        {
          role: "user",
          content: requestContent,
        },
      ],
    }),
}, { maxAttempts: 3, timeoutMs: 60000 });

  const rawResponse = await response.text();

  let data = null;

  try {
    data = JSON.parse(rawResponse);
  } catch {
    const preview = rawResponse
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 500);

    throw new Error(
      `FreeLLMAPI returned non-JSON response (HTTP ${response.status}): ${preview}`
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
      data?.error ||
      `FreeLLMAPI request failed with status ${response.status}`
    );
  }

  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("FreeLLMAPI returned an empty response");
  }

  return {
    response: content,
    provider: "freellmapi",
    model: providerModel,
  };
}

async function checkConnection() {
  const baseUrl =
    process.env.FREELLMAPI_BASE_URL || "http://127.0.0.1:3001/v1";

  const apiKey = process.env.FREELLMAPI_API_KEY;

  if (!apiKey) {
    return {
      configured: false,
      connected: false,
    };
  }

  try {
    const response = await fetch(`${baseUrl}/models`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    return {
      configured: true,
      connected: response.ok,
    };
  } catch {
    return {
      configured: true,
      connected: false,
    };
  }
}

module.exports = {
  generateResponse,
  checkConnection,
  extractAttachmentText,
  buildAttachmentContent,
};
