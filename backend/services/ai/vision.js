const DEFAULT_VISION_MODEL = process.env.VISION_MODEL || "qwen3.8-27b";

async function analyzeImagesBase({
  images = [],
  prompt = "Analyze the attached image carefully. Describe what is visible, read relevant text, explain important details, and answer the user's request. Do not invent details that cannot be determined from the image.",
}) {
  const baseUrl = (
    process.env.FREELLMAPI_BASE_URL ||
    "http://127.0.0.1:3001/v1"
  ).replace(/\/$/, "");

  const apiKey = process.env.FREELLMAPI_API_KEY;

  if (!apiKey) {
    throw new Error("FREELLMAPI_API_KEY is not configured");
  }

  if (!Array.isArray(images) || images.length === 0) {
    throw new Error("At least one image is required");
  }

  const content = [
    {
      type: "text",
      text: prompt,
    },
  ];

  for (const image of images) {
    if (!image?.buffer) continue;

    const mime = (image.mimetype || "").toLowerCase();

    if (!mime.startsWith("image/")) {
      continue;
    }

    const base64 = image.buffer.toString("base64");

    content.push({
      type: "image_url",
      image_url: {
        url: `data:${image.mimetype};base64,${base64}`,
      },
    });
  }

  if (content.length === 1) {
    throw new Error("No valid image attachments were provided");
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DEFAULT_VISION_MODEL,
      max_tokens: 2500,
      messages: [
        {
          role: "system",
          content:
            "You are ECLIPSEVEX Vision Viewer. Analyze images accurately and clearly. Separate directly visible facts from uncertain interpretations. If text is visible, transcribe relevant portions accurately. For diagrams, screenshots, charts, worksheets, or documents shown as images, explain their contents and reasoning step by step when requested. Never claim to see information that is not actually visible.",
        },
        {
          role: "user",
          content,
        },
      ],
    }),
  });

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
      `FreeLLMAPI Vision returned non-JSON response (HTTP ${response.status}): ${preview}`
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
        data?.error ||
        `FreeLLMAPI Vision request failed with status ${response.status}`
    );
  }

  const result = data?.choices?.[0]?.message?.content;

  if (!result) {
    throw new Error("FreeLLMAPI Vision returned an empty response");
  }

  return {
    response: result,
    provider: "freellmapi-vision",
    model: data?.model || DEFAULT_VISION_MODEL,
  };
}

// ECLIPSE_UI_SPEC
const UI_SPEC_RULE = "If this image shows an app screen, UI, poster, logo or other visual design, end your answer with a DESIGN SPEC for rebuilding it: canvas size and aspect; background (hex colors, gradients, or what the photo shows); layout with column count and positions as percentages of width and height; every element in reading order with its text exactly as shown, its size as a percentage of width, shape, corner radius and hex colors; typography (size, weight, color, shadow); badges, dots and bars with positions; and anything you could not read clearly. Give numbers, not adjectives. Do not invent elements.";
async function analyzeImages(args = {}) {
  const p = String(args.prompt || "Analyze the attached image carefully. Describe what is visible, read relevant text, explain important details, and answer the user's request. Do not invent details that cannot be determined from the image.");
  return analyzeImagesBase({ ...args, prompt: p + "\n\n" + UI_SPEC_RULE });
}

async function getStatus() {
  const baseUrl = (
    process.env.FREELLMAPI_BASE_URL ||
    "http://127.0.0.1:3001/v1"
  ).replace(/\/$/, "");

  const apiKey = process.env.FREELLMAPI_API_KEY;

  if (!apiKey) {
    return {
      configured: false,
      connected: false,
      model: DEFAULT_VISION_MODEL,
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
      model: DEFAULT_VISION_MODEL,
    };
  } catch {
    return {
      configured: true,
      connected: false,
      model: DEFAULT_VISION_MODEL,
    };
  }
}

module.exports = {
  analyzeImages,
  getStatus,
};
