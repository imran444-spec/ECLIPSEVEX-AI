"use strict";

const RETRYABLE_STATUS = new Set([
  408, 425, 429, 500, 502, 503, 504
]);

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error("Request cancelled"));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      reject(new Error("Request cancelled"));
    }

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function getRetryDelay(response, attempt) {
  const retryAfter = response.headers.get("retry-after");

  if (retryAfter) {
    const seconds = Number(retryAfter);

    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1000, 10000);
    }

    const retryDate = Date.parse(retryAfter);

    if (Number.isFinite(retryDate)) {
      return Math.min(Math.max(retryDate - Date.now(), 0), 10000);
    }
  }

  return Math.min(1000 * 2 ** (attempt - 1), 4000);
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

  const externalSignal = options.signal;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (externalSignal?.aborted) {
      throw new Error("Request cancelled");
    }

    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener("abort", onExternalAbort, {
      once: true
    });

    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    let response;

    try {
      response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      // Read the body while the timeout is still active.
      const body = await response.text();

      // Return a response-like object so existing callers can still
      // use response.text() and response.ok without further network I/O.
      const bufferedResponse = {
        status: response.status,
        ok: response.ok,
        headers: response.headers,
        body: null,
        text: async () => body,
        json: async () => JSON.parse(body)
      };

      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);

      if (
        !RETRYABLE_STATUS.has(response.status) ||
        attempt === maxAttempts
      ) {
        return bufferedResponse;
      }

      const delay = getRetryDelay(response, attempt);

      console.warn(
        `[AI retry] HTTP ${response.status}; attempt ${attempt}/${maxAttempts}; retrying in ${delay}ms`
      );

      await sleep(delay, externalSignal);
    } catch (error) {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);

      if (externalSignal?.aborted) {
        throw new Error("Request cancelled");
      }

      if (timedOut) {
        throw new Error(`AI upstream timed out after ${timeoutMs}ms`);
      }

      // Do not repeat a POST after a network failure: the upstream
      // service might already have processed the generation request.
      throw new Error(
        `AI upstream request failed: ${error?.message || "network error"}`
      );
    }
  }

  throw new Error("AI upstream request failed");
}

module.exports = { retryFetch };
