const { spawn } = require("child_process");
const path = require("path");

const PYTHON =
  process.env.HAYSTACK_PYTHON ||
  path.join(__dirname, "../../.venv-haystack/bin/python");

const SCRIPT =
  process.env.HAYSTACK_INTENT_SCRIPT ||
  path.join(__dirname, "haystack_intent.py");

function classifyIntent(
  message,
  timeoutMs = Number(process.env.HAYSTACK_INTENT_TIMEOUT_MS || 60000)
) {
  return new Promise((resolve, reject) => {
    if (typeof message !== "string" || !message.trim()) {
      return reject(new Error("message is required"));
    }

    const child = spawn(
      PYTHON,
      [SCRIPT],
      {
        cwd: path.join(__dirname, "../.."),
        stdio: ["pipe", "pipe", "pipe"],
      }
    );

    let stdout = "";
    let stderr = "";
    let settled = false;

    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(value);
    };

    const timer = setTimeout(() => {
      child.kill("SIGTERM");

      finish(
        reject,
        new Error(`Haystack intent classification timed out after ${timeoutMs}ms`)
      );
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      finish(reject, error);
    });

    child.on("close", (code) => {
      if (code !== 0) {
        const detail = stderr.trim() || stdout.trim() || `exit code ${code}`;
        return finish(
          reject,
          new Error(`Haystack intent classifier failed: ${detail}`)
        );
      }

      try {
        const result = JSON.parse(stdout.trim());

        if (!result.success) {
          return finish(
            reject,
            new Error(result.error || "Haystack intent classification failed")
          );
        }

        if (typeof result.intent !== "string" || !result.intent.trim()) {
          return finish(
            reject,
            new Error("Haystack returned no intent")
          );
        }

        finish(resolve, result);
      } catch (error) {
        finish(
          reject,
          new Error(
            `Invalid Haystack JSON response: ${error.message}. Output: ${stdout.trim()}`
          )
        );
      }
    });

    child.stdin.write(
      JSON.stringify({
        message: message.trim(),
      })
    );

    child.stdin.end();
  });
}

module.exports = {
  classifyIntent,
};
