const mockProvider = require("./mock");
const freellmapiProvider = require("./freellmapi");
const openjarvisProvider = require("./openjarvis");
const picoclawProvider = require("./picoclaw");
const visionProvider = require("./vision");

const providers = {
  mock: mockProvider,
  freellmapi: freellmapiProvider,
  openjarvis: openjarvisProvider,
  picoclaw: picoclawProvider,
  vision: visionProvider,
};

async function generateResponse({
  message,
  model,
  provider: requestedProvider,
  file,
  files = [],
  history,
  projectId,
  workspace
}) {
  const providerName =
    requestedProvider ||
    process.env.AI_PROVIDER ||
    "mock";

  const provider = providers[providerName];

  if (!provider) {
    throw new Error(`Unknown AI provider: ${providerName}`);
  }

  const request = {
    message,
    model,
    file,
    files,
    history,
    projectId,
    workspace,
  };

  try {
    const result = await provider.generateResponse(request);

    if (
      providerName === "openjarvis" &&
      (!result ||
        typeof result.response !== "string" ||
        !result.response.trim())
    ) {
      throw new Error("OpenJarvis returned an empty response.");
    }

    return result;
  } catch (openjarvisError) {
    if (providerName !== "openjarvis") {
      throw openjarvisError;
    }

    console.warn(
      "[ECLIPSEVEX FALLBACK] OpenJarvis generation failed; trying FreeLLMAPI.",
      openjarvisError?.message || openjarvisError
    );

    let fallbackResult;

    try {
      fallbackResult = await freellmapiProvider.generateResponse(request);

      if (
        !fallbackResult ||
        typeof fallbackResult.response !== "string" ||
        !fallbackResult.response.trim()
      ) {
        throw new Error("FreeLLMAPI returned an empty response.");
      }
    } catch (fallbackError) {
      console.error(
        "[ECLIPSEVEX FALLBACK] Non-streaming fallback failed:",
        fallbackError?.stack || fallbackError
      );

      throw new Error(
        "Both OpenJarvis and FreeLLMAPI generation failed."
      );
    }

    console.warn("[ECLIPSEVEX FALLBACK] FreeLLMAPI response succeeded.");
    return fallbackResult;
  }
}

async function getProviderStatus() {
  const active = process.env.AI_PROVIDER || "mock";

  const status = {
    active,
    available: Object.keys(providers),
  };

  for (const [name, provider] of Object.entries(providers)) {
    if (typeof provider.getStatus === "function") {
      try {
        status[name] = await provider.getStatus();
      } catch {
        status[name] = {
          configured: name === "mock",
          connected: false,
        };
      }
    } else {
      status[name] = {
        configured: name === "mock" || name === "freellmapi",
        connected: name === "mock",
      };
    }
  }

  return status;
}

async function streamResponse({
  message,
  model,
  provider: requestedProvider,
  file,
  files = [],
  history,
  projectId,
  workspace,
  onChunk,
}) {
  const providerName =
    requestedProvider ||
    process.env.AI_PROVIDER ||
    "mock";

  const provider = providers[providerName];

  if (!provider) {
    throw new Error(`Unknown AI provider: ${providerName}`);
  }

  if (typeof provider.streamResponse !== "function") {
    throw new Error(
      `AI provider "${providerName}" does not support streaming`
    );
  }

  if (providerName !== "openjarvis") {
    return provider.streamResponse({
      message,
      model,
      file,
      files,
      history,
      projectId,
      workspace,
      onChunk,
    });
  }

  // Fall back if OpenJarvis fails before answer text begins.
  // Preserve all existing activity and tool events.
  let answerTextEmitted = false;
  const trackedOnChunk = async (event) => {
    if (
      event?.type === "content" &&
      typeof event.content === "string" &&
      event.content.length > 0
    ) {
      answerTextEmitted = true;
    }
    if (typeof onChunk === "function") await onChunk(event);
  };

  try {
    return await provider.streamResponse({
      message, model, file, files, history, projectId, workspace,
      onChunk: trackedOnChunk,
    });
  } catch (openjarvisError) {
    if (answerTextEmitted) throw openjarvisError;

    console.warn(
      "[ECLIPSEVEX FALLBACK] OpenJarvis streaming failed before events; trying FreeLLMAPI.",
      openjarvisError?.message || openjarvisError
    );

    let fallbackResult;
    try {
      fallbackResult = await freellmapiProvider.generateResponse({
        message, model, file, files, history, projectId, workspace,
      });
      if (!fallbackResult || typeof fallbackResult.response !== 'string' || !fallbackResult.response.trim()) {
        throw new Error("FreeLLMAPI returned an empty response.");
      }
    } catch (fallbackError) {
      console.error(
        "[ECLIPSEVEX FALLBACK] Streaming fallback failed:",
        fallbackError?.message || fallbackError
      );
      throw new Error("Both OpenJarvis streaming and FreeLLMAPI fallback failed.");
    }

    console.warn("[ECLIPSEVEX FALLBACK] FreeLLMAPI response succeeded.");
    if (typeof onChunk === "function") {
      await onChunk({
        type: "activity", phase: "running",
        status: "OpenJarvis is unavailable; using FreeLLMAPI.",
        tool: "freellmapi",
      });
      await onChunk({ type: 'content', content: fallbackResult.response });
      await onChunk({
        type: 'done', provider: 'freellmapi',
        model: fallbackResult.model || model || "auto",
        usage: fallbackResult.usage || null,
        complexity: fallbackResult.complexity || null,
      });
    }
    return fallbackResult;
  }
}

module.exports = {
  generateResponse,
  streamResponse,
  getProviderStatus,
};
