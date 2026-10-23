const crypto = require("crypto");
const { startWorker, getWorker } = require("../agent/openjarvis-worker");
const {
  buildAttachmentContent,
} = require("./freellmapi");

const BASE_URL = (process.env.OPENJARVIS_BASE_URL || "http://127.0.0.1:8102/v1").replace(/\/$/, "");
const DEFAULT_MODEL = process.env.OPENJARVIS_MODEL || "gemini-flash-lite-latest";

async function buildUserContent(message, files = [], onChunk = null) {
  if (Array.isArray(files) && files.length > 0 && typeof onChunk === "function") {
    const hasImages = files.some((file) =>
      (file?.mimetype || "").toLowerCase().startsWith("image/")
    );

    const hasDocuments = files.some((file) => {
      const mime = (file?.mimetype || "").toLowerCase();
      const name = (file?.originalname || "").toLowerCase();

      return (
        !mime.startsWith("image/") &&
        (
          mime === "application/pdf" ||
          mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
          mime === "application/vnd.ms-excel" ||
          mime.startsWith("text/") ||
          /\.(pdf|docx|xlsx|xls|txt|md|csv|json|log)$/i.test(name)
        )
      );
    });

    if (hasImages) {
      await onChunk({
        type: "activity",
        phase: "analyzing_image",
        status: "Analyzing your image…",
      });
    }

    if (hasDocuments) {
      await onChunk({
        type: "activity",
        phase: "reading_attachment",
        status: "Reading file…",
      });
    }
  }

  const attachments = await buildAttachmentContent(files);

  if (!attachments.length) {
    return message || "";
  }

  return [
    {
      type: "text",
      text:
        message ||
        "Analyze the attached files and explain the important information.",
    },
    ...attachments,
  ];
}

async function resolveBaseUrl({ projectId, workspace, model } = {}) {
  if (!workspace) {
    throw new Error("A restricted OpenJarvis workspace is required");
  }

  const resolvedWorkspace = require("path").resolve(workspace);
  const workerKey = projectId
    ? String(projectId)
    : "general-" + crypto.createHash("sha256")
        .update(resolvedWorkspace)
        .digest("hex")
        .slice(0, 32);

  let worker = getWorker(workerKey);
  if (!worker) {
    worker = await startWorker({
      projectId: workerKey,
      workspace: resolvedWorkspace,
      model: model || DEFAULT_MODEL,
    });
  }

  return worker.url;
}

async function generateResponse({
  message,
  model,
  file,
  files = [],
  history = [],
  projectId,
  workspace,
  onChunk = null,
  maxTokens = null,
}) {
  const attachments =
    Array.isArray(files) && files.length > 0
      ? files
      : file
        ? [file]
        : [];

  const userContent = await buildUserContent(
    message,
    attachments,
    onChunk
  );

  const response = await fetch(`${await resolveBaseUrl({
    projectId,
    workspace,
    model: model || DEFAULT_MODEL,
  })}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODEL,
      ...(Number.isFinite(Number(maxTokens)) && Number(maxTokens) > 0
        ? { max_tokens: Math.floor(Number(maxTokens)) }
        : {}),
      messages: [
        {
          role: "system",
          content:
            "You are ECLIPSEVEX AI, the AI assistant presented to the user through the ECLIPSEVEX AI application. " +
            "Present yourself as ECLIPSEVEX AI. Do not identify yourself as OpenJarvis unless the user specifically asks which underlying engine or framework you use.",
        },
        ...history.map((item) => ({
          role: item.role,
          content: item.content,
        })),
        {
          role: "user",
          content: userContent,
        },
      ],
    }),
  });

  const rawBody = await response.text();

  let data = {};
  try {
    data = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    const detail =
      data?.error?.message ||
      data?.error ||
      rawBody ||
      "(empty response body)";

    throw new Error(
      `OpenJarvis returned HTTP ${response.status}: ${detail}`
    );
  }

  return {
    response: data?.choices?.[0]?.message?.content || "",
    provider: "openjarvis",
    model: data?.model || model || DEFAULT_MODEL,
    usage: data?.usage || null,
    complexity: data?.complexity || null,
  };
}

async function streamResponse({
  message,
  model,
  file,
  files = [],
  history = [],
  projectId,
  workspace,
  onChunk,
}) {
  const attachments =
    Array.isArray(files) && files.length > 0
      ? files
      : file
        ? [file]
        : [];

  const userContent = await buildUserContent(message, attachments, onChunk);

  const response = await fetch(`${await resolveBaseUrl({
    projectId,
    workspace,
    model: model || DEFAULT_MODEL,
  })}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODEL,
      stream: true,
      messages: [
        {
          role: "system",
          content:
            "You are ECLIPSEVEX AI, the AI assistant presented to the user through the ECLIPSEVEX AI application. " +
            "Present yourself as ECLIPSEVEX AI. Do not identify yourself as OpenJarvis unless the user specifically asks which underlying engine or framework you use.",
        },
        ...history.map((item) => ({
          role: item.role,
          content: item.content,
        })),
        {
          role: "user",
          content: userContent,
        },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    const rawBody = await response.text();
    let data = {};

    try {
      data = rawBody ? JSON.parse(rawBody) : {};
    } catch {}

    const detail =
      data?.error?.message ||
      data?.error ||
      rawBody ||
      "(empty response body)";

    throw new Error(
      `OpenJarvis streaming returned HTTP ${response.status}: ${detail}`
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalMeta = {
    usage: null,
    complexity: null,
    model: model || DEFAULT_MODEL,
  };

  let currentEvent = null;

  const normalizeAgentEvent = (eventName, data) => {
    if (!eventName) return null;

    const tool =
      data?.tool ||
      data?.tool_name ||
      data?.name ||
      data?.function?.name ||
      data?.function?.function?.name ||
      null;

    const toolName = typeof tool === "string" ? tool : null;

    const toolStatus = {
      apply_patch: "Applying code changes…",
      audio_transcribe: "Transcribing audio…",
      calculator: "Calculating…",
      calendar_search: "Searching calendar events…",
      calendar_upcoming: "Checking upcoming events…",
      channel_list: "Checking available channels…",
      channel_send: "Sending a message…",
      channel_status: "Checking channel status…",
      code_interpreter: "Running code…",
      code_interpreter_docker: "Running code in a container…",
      db_query: "Querying a database…",
      digest_collect: "Collecting information…",
      docker_shell_exec: "Running a container command…",
      file_read: "Reading files…",
      file_write: "Writing files…",
      get_weather: "Checking the weather…",
      git_commit: "Creating a Git commit…",
      git_diff: "Reviewing code changes…",
      git_log: "Reading Git history…",
      git_status: "Checking Git status…",
      http_request: "Fetching web content…",
      image_generate: "Generating an image…",
      kg_add_entity: "Adding a knowledge entity…",
      kg_add_relation: "Linking knowledge entities…",
      kg_neighbors: "Exploring connected knowledge…",
      kg_query: "Searching the knowledge graph…",
      knowledge_sql: "Querying the knowledge database…",
      llm: "Consulting an AI model…",
      memory_index: "Indexing information…",
      memory_manage: "Managing memory…",
      memory_retrieve: "Retrieving memories…",
      memory_search: "Searching memory…",
      memory_store: "Saving to memory…",
      pdf_extract: "Extracting PDF content…",
      repl: "Executing code…",
      retrieval: "Searching your knowledge…",
      scan_chunks: "Scanning relevant documents…",
      shell_exec: "Running a command…",
      skill_manage: "Managing agent skills…",
      text_to_speech: "Generating speech…",
      think: "Reviewing the next step…",
      user_profile_manage: "Managing assistant preferences…",
      web_search: "Researching the web…",
    };

    const toolCompleted = {
      apply_patch: "Code changes applied",
      audio_transcribe: "Audio transcription completed",
      calculator: "Calculation completed",
      calendar_search: "Calendar search completed",
      calendar_upcoming: "Calendar checked",
      channel_list: "Channel list retrieved",
      channel_send: "Message sent",
      channel_status: "Channel status retrieved",
      code_interpreter: "Code execution completed",
      code_interpreter_docker: "Container code execution completed",
      db_query: "Database query completed",
      digest_collect: "Information collection completed",
      docker_shell_exec: "Container command completed",
      file_read: "Finished reading files",
      file_write: "Finished writing files",
      get_weather: "Weather lookup completed",
      git_commit: "Git commit completed",
      git_diff: "Code review completed",
      git_log: "Git history retrieved",
      git_status: "Git status checked",
      http_request: "Web request completed",
      image_generate: "Image generation completed",
      kg_add_entity: "Knowledge entity added",
      kg_add_relation: "Knowledge relationship added",
      kg_neighbors: "Related knowledge retrieved",
      kg_query: "Knowledge graph search completed",
      knowledge_sql: "Knowledge database query completed",
      llm: "AI model response received",
      memory_index: "Memory indexing completed",
      memory_manage: "Memory management completed",
      memory_retrieve: "Memory retrieval completed",
      memory_search: "Memory search completed",
      memory_store: "Memory saved",
      pdf_extract: "PDF extraction completed",
      repl: "Code execution completed",
      retrieval: "Knowledge retrieval completed",
      scan_chunks: "Document scan completed",
      shell_exec: "Command completed",
      skill_manage: "Skill management completed",
      text_to_speech: "Speech generation completed",
      think: "Finished reviewing the next step",
      user_profile_manage: "Assistant preferences updated",
      web_search: "Web research completed",
    };

    if (eventName === "agent_turn_start") {
      return {
        type: "activity",
        phase: "planning",
        status: "Planning the task…",
      };
    }

    if (eventName === "inference_start") {
      return {
        type: "activity",
        phase: "thinking",
        status: "Thinking about the next step…",
      };
    }

    if (eventName === "tool_call_start") {
      return {
        type: "activity",
        phase:
          toolName === "file_read"
            ? "reading"
            : toolName === "file_write"
              ? "writing"
              : toolName === "code_interpreter"
                ? "execution"
                : toolName === "web_search"
                  ? "research"
                  : toolName === "think"
                    ? "thinking"
                    : "tool",
        status:
          (toolName && toolStatus[toolName]) ||
          (toolName ? `Calling ${toolName}…` : "Working…"),
        tool: toolName,
      };
    }

    if (eventName === "tool_call_end") {
      const succeeded =
        typeof data?.success === "boolean"
          ? data.success
          : !data?.error;

      const argumentsText =
        typeof data?.arguments === "string"
          ? data.arguments
          : data?.arguments
            ? JSON.stringify(data.arguments)
            : null;

      const resultText =
        typeof data?.result === "string"
          ? data.result
          : data?.result
            ? JSON.stringify(data.result)
            : null;

      return {
        type: "tool_result",
        tool: toolName,
        arguments: argumentsText,
        result: resultText,
        metadata: data?.metadata ?? null,
        status:
          data?.status ||
          (succeeded
            ? (toolName && toolCompleted[toolName]) ||
              (toolName ? `${toolName} completed` : "Operation completed")
            : (toolName ? `${toolName} failed` : "The operation failed")),
        success: succeeded,
        latency:
          data?.latency ??
          data?.duration_ms ??
          data?.duration ??
          null,
      };
    }

    if (eventName === "tool_timeout") {
      return {
        type: "activity",
        phase: "error",
        status: "Tool timed out",
        tool: toolName,
      };
    }

    if (
      eventName === "agent_tick_error" ||
      eventName === "security_alert" ||
      eventName === "security_block" ||
      eventName === "capability_denied"
    ) {
      return {
        type: "activity",
        phase: "error",
        status:
          eventName === "capability_denied"
            ? "Requested capability was denied"
            : eventName === "security_block"
              ? "Action blocked by security policy"
              : "Agent encountered an error",
      };
    }

    if (eventName === "agent_turn_end") {
      return {
        type: "activity",
        phase: "completed",
        status: "Agent step completed",
      };
    }

    if (eventName === "agent_budget_exceeded") {
      return {
        type: "activity",
        phase: "error",
        status: "Agent budget limit reached",
      };
    }

    if (eventName === "agent_stall_detected") {
      return {
        type: "activity",
        phase: "error",
        status: "Agent stalled",
      };
    }

    return null;
  };

  const processSseEvent = async (eventName, payload) => {
    if (!payload || payload === "[DONE]") return;

    let chunk;
    try {
      chunk = JSON.parse(payload);
    } catch {
      return;
    }

    if (eventName) {
      const normalized = normalizeAgentEvent(eventName, chunk);

      if (normalized) {
        await onChunk(normalized);
      }

      return;
    }

    const delta = chunk?.choices?.[0]?.delta?.content;

    if (typeof delta === "string" && delta) {
      console.log(
        "[OPENJARVIS SSE CONTENT]",
        JSON.stringify(delta)
      );

      await onChunk({
        type: "content",
        content: delta,
      });
    }

    if (chunk?.usage) {
      finalMeta.usage = chunk.usage;
    }

    if (chunk?.complexity) {
      finalMeta.complexity = chunk.complexity;
    }

    if (chunk?.model) {
      finalMeta.model = chunk.model;
    }
  };

  while (true) {
    const { value, done } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("event:")) {
        currentEvent = line.slice(6).trim();
        continue;
      }

      if (!line.startsWith("data:")) continue;

      const payload = line.slice(5).trim();

      console.log(
        "[OPENJARVIS SSE RAW]",
        JSON.stringify({
          event: currentEvent,
          payload,
        })
      );

      await processSseEvent(currentEvent, payload);

      currentEvent = null;
    }
  }

  const tail = buffer.trim();

  if (tail.startsWith("data:")) {
    const payload = tail.slice(5).trim();

    if (payload && payload !== "[DONE]") {
      try {
        const chunk = JSON.parse(payload);

        if (chunk?.usage) {
          finalMeta.usage = chunk.usage;
        }

        if (chunk?.complexity) {
          finalMeta.complexity = chunk.complexity;
        }

        if (chunk?.model) {
          finalMeta.model = chunk.model;
        }
      } catch {}
    }
  }

  await onChunk({
    type: "done",
    provider: "openjarvis",
    model: finalMeta.model,
    usage: finalMeta.usage,
    complexity: finalMeta.complexity,
  });
}

async function getStatus() {
  try {
    const response = await fetch(`${BASE_URL}/models`);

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
  streamResponse,
  getStatus,
};
