import { setTimeout as sleep } from "node:timers/promises";

// The sitemap workers share one request budget, including retries.
export function createAuditFetch({
  timeoutMs,
  spacingMs = 0,
  request = fetch,
  now = Date.now,
  wait = sleep,
}) {
  let nextStart = 0;
  let stopped;
  async function acquire() {
    while (!stopped) {
      const current = now();
      if (current >= nextStart) {
        nextStart = current + spacingMs;
        return;
      }
      await wait(nextStart - current);
    }
    throw stopped;
  }

  return async function auditFetch(url, init = {}) {
    for (let attempt = 0; ; attempt++) {
      await acquire();
      let response;
      try {
        response = await request(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
        const status = response.status;
        const transient = status === 408 || status === 429 || status >= 500;
        if (!transient || attempt === 2) {
          // Keep the same deadline while reading the body, not just the headers.
          if (status === 429) stopped = new Error("HTTP 429 persisted; audit stopped");
          return { response, body: await response.text() };
        }
      } catch (error) {
        if (attempt === 2 || stopped) throw error;
        await wait(500 * 2 ** attempt);
        continue;
      }

      const header = response.headers.get("retry-after")?.trim() || "";
      const retryMs = /^\d+$/.test(header)
        ? Number(header) * 1000
        : Date.parse(header) - now();
      const fallback = (response.status === 429 ? 5000 : 500) * 2 ** attempt;
      const delay = Math.max(fallback, retryMs || 0);
      // Never resume before a long server cooldown or queue thousands of failed requests.
      if (delay > 120000) {
        stopped = new Error(`HTTP ${response.status}: Retry-After exceeds two minutes`);
      } else if (response.status === 429 || retryMs > 0) {
        nextStart = Math.max(nextStart, now() + delay);
      }
      await response.body?.cancel().catch(() => {});
      if (stopped) throw stopped;
      if (response.status !== 429 && !(retryMs > 0)) await wait(delay);
    }
  };
}
