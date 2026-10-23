"use strict";

const RETRYABLE_STATUS = new Set([
  408, 425, 429, 500, 502, 503, 504
]);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function retryFetch(url, options = {}, config = {}) {
  const maxAttempts = Math.min(
    Math.max(Number(config.maxAttempts) || 3, 1),
    4
  );

  const timeoutMs = Math.min(
    Math.max(Number(config.timeoutMs) || 60000, 1000),
    120000
  );

  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const externalSignal = options.signal;
    let timedOut = false;

    const abortFromExternal = () => controller.abort();

    if (externalSignal?.aborted) {
      throw new Error("Request cancelled");
    }

    externalSignal?.addEventListener("abort", abortFromExternal, {
      once: true
    });

    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      if (
        !RETRYABLE_STATUS.has(response.status) ||
        attempt === maxAttempts
      ) {
        return response;
      }

      await response.body?.cancel().catch(() => {});

      const delay = Math.min(1000 * 2 ** (attempt - 1), 4000);
      console.warn(
        `[AI retry] HTTP ${response.status}; attempt ${attempt}/${maxAttempts}; retrying in ${delay}ms`
      );

      await sleep(delay);
    } catch (error) {
      if (externalSignal?.aborted) {
        throw new Error("Request cancelled");
      }

      lastError = error;

      if (attempt === maxAttempts) {
        if (timedOut) {
          throw new Error(`AI upstream timed out after ${timeoutMs}ms`);
        }

        throw new Error(
          `AI upstream request failed after ${maxAttempts} attempts: ${
            error?.message || "network error"
          }`
        );
      }

      const delay = Math.min(1000 * 2 ** (attempt - 1), 4000);
      console.warn(
        `[AI retry] Network error; attempt ${attempt}/${maxAttempts}; retrying in ${delay}ms`
      );

      await sleep(delay);
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", abortFromExternal);
    }
  }

  throw lastError || new Error("AI upstream request failed");
}

module.exports = { retryFetch };
