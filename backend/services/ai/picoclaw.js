"use strict";

const { spawn } = require("node:child_process");

const RUNNER = "/home/picoclaw/message_runner.py";
const DEFAULT_TIMEOUT_MS = 90000;
const MAX_OUTPUT_BYTES = 1024 * 1024;

function getTimeout() {
  const value = Number(process.env.PICOCLAW_TIMEOUT_MS);
  if (!Number.isFinite(value)) return DEFAULT_TIMEOUT_MS;
  return Math.min(Math.max(Math.floor(value), 10000), 180000);
}

function createSessionId() {
  return `eclipsevex-${require("node:crypto").randomUUID()}`;
}

function runAgent(message, sessionId, model) {
  if (typeof message !== "string" || !message.trim()) {
    return Promise.reject(new Error("PicoClaw requires a non-empty message"));
  }

  if (message.length > 50000) {
    return Promise.reject(new Error("PicoClaw message exceeds the size limit"));
  }

  if (
    typeof sessionId !== "string" ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(sessionId)
  ) {
    return Promise.reject(new Error("Invalid PicoClaw session identifier"));
  }

  return new Promise((resolve, reject) => {
    const child = spawn(
      "termux-chroot",
      [
        "python3",
        RUNNER,
        sessionId,
        Buffer.from(message, "utf8").toString("base64"),
        ...(model ? [model] : []),
      ],
      {
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
        env: process.env,
      }
    );

    let stdout = "";
    let stderr = "";
    let outputBytes = 0;
    let settled = false;
    let timedOut = false;

    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      if (error) reject(error);
      else resolve(result);
    };

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");

      const forceKill = setTimeout(() => {
        if (child.exitCode === null && !child.killed) {
          child.kill("SIGKILL");
        }
      }, 2000);

      forceKill.unref();

      finish(new Error("PicoClaw execution timed out"));
    }, getTimeout());

    child.stdout.on("data", (chunk) => {
      outputBytes += chunk.length;

      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill("SIGTERM");
        finish(new Error("PicoClaw output exceeded the size limit"));
        return;
      }

      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk) => {
      if (stderr.length < 16000) {
        stderr += chunk.toString("utf8").slice(0, 16000 - stderr.length);
      }
    });

    child.on("error", (error) => {
      finish(new Error(`Could not start PicoClaw: ${error.message}`));
    });

    child.on("close", (code) => {
      if (settled) return;

      if (timedOut) {
        finish(new Error("PicoClaw execution timed out"));
        return;
      }

      if (code !== 0) {
        finish(new Error(`PicoClaw exited with code ${code}`));
        return;
      }

      const cleanedOutput = stdout
        .replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, "");

      // The CLI banner precedes the final lobster-prefixed response.
      // Preserve every line of a multiline response.
      const marker = /🦞[ \t]*/g;
      let match;
      let lastMarkerIndex = -1;
      let lastContentIndex = -1;

      while ((match = marker.exec(cleanedOutput)) !== null) {
        lastMarkerIndex = match.index;
        lastContentIndex = marker.lastIndex;
      }

      const response = lastMarkerIndex >= 0
        ? cleanedOutput.slice(lastContentIndex).trim()
        : cleanedOutput
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
            .filter((line) => !/[█╔╗╚╝║═╠╣╦╩╬╭╮╯╰─┌┐└┘]/.test(line))
            .join("\n")
            .trim();

      if (!response) {
        finish(new Error("PicoClaw returned an empty response"));
        return;
      }

      finish(null, {
        response,
        provider: "picoclaw",
        model: model || process.env.PICOCLAW_MODEL || "eclipse-openjarvis",
      });
    });
  });
}

async function generateResponse({ message, history = [], model }) {
  const context = Array.isArray(history)
    ? history.slice(-20).map((item) => {
        const role = item?.role === "assistant" ? "Assistant" : "User";
        const content =
          typeof item?.content === "string" ? item.content : "";
        return `${role}: ${content}`;
      })
    : [];

  const prompt = [
    "You are ECLIPSEVEX AI, powered by the PicoClaw agent.",
    "Answer the user's latest message helpfully.",
    ...context,
    `User: ${message}`,
  ].join("\n\n");

  const requestedModel =
    typeof model === "string" ? model.trim() : "";

  const configuredModel =
    typeof process.env.PICOCLAW_MODEL === "string"
      ? process.env.PICOCLAW_MODEL.trim()
      : "";

  // Translate ECLIPSEVEX UI labels into the configured PicoClaw alias.
  const uiModels = new Set([
    "ECLIPSEVEX Auto",
    "ECLIPSEVEX Fast"
  ]);

  const selectedModel =
    uiModels.has(requestedModel)
      ? (configuredModel || "eclipse-openjarvis")
      : (requestedModel || configuredModel || "eclipse-openjarvis");

  const sessionId = createSessionId();
  const result = await runAgent(prompt, sessionId, selectedModel);

  return {
    ...result,
    model: selectedModel || result.model,
  };
}

async function getStatus() {
  return {
    configured: true,
    connected: null,
    checked: false,
    transport: "termux-chroot-cli",
    note: "Live PicoClaw connectivity has not been checked by this status endpoint."
  };
}
module.exports = {
  generateResponse,
  getStatus,
};
