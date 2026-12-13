import assert from "node:assert/strict";
import test from "node:test";
import { createAuditFetch } from "./seo-fetch.mjs";

function mock(responses, spacingMs = 0) {
  let clock = 0;
  const times = [];
  const fetchPage = createAuditFetch({
    timeoutMs: 1000,
    spacingMs,
    now: () => clock,
    wait: async (ms) => {
      // Let a worker that already acquired its slot issue the request before time advances.
      await Promise.resolve();
      clock += ms;
    },
    request: async (_url, { signal }) => {
      assert.ok(signal instanceof AbortSignal);
      times.push(clock);
      const value = responses.shift();
      if (value instanceof Error) throw value;
      return value;
    },
  });
  return { times, fetchPage };
}

test("timeouts before and after headers receive fresh attempts", async () => {
  const timeout = new DOMException("timed out", "TimeoutError");
  const { fetchPage, times } = mock([
    timeout, { status: 200, text: async () => { throw timeout; } }, new Response("ok"),
  ]);
  assert.equal((await fetchPage("/")).body, "ok");
  assert.deepEqual(times, [0, 500, 1500]);
});

test("server backoff is respected in seconds and as an HTTP date", async () => {
  for (const header of ["12", new Date(12000).toUTCString()]) {
    const { fetchPage, times } = mock([
      new Response(null, { status: 429, headers: { "Retry-After": header } }),
      new Response("ok"),
    ]);
    await fetchPage("/");
    assert.deepEqual(times, [0, 12000]);
  }
});

test("workers share the minimum interval between starts", async () => {
  const { fetchPage, times } = mock([new Response("a"), new Response("b")], 100);
  await Promise.all([fetchPage("/a"), fetchPage("/b")]);
  assert.deepEqual(times, [0, 100]);
});

test("404 is returned without retries and persistent 503 remains a failure", async () => {
  for (const [status, count] of [[404, 1], [503, 3]]) {
    const { fetchPage, times } = mock(Array.from({ length: count }, () => new Response(null, { status })));
    assert.equal((await fetchPage("/")).response.status, status);
    assert.equal(times.length, count);
  }
});

test("a long Retry-After or repeated rate limits stop further traffic", async () => {
  const { fetchPage, times } = mock([
    new Response(null, { status: 429, headers: { "Retry-After": "3600" } }),
  ]);
  await assert.rejects(fetchPage("/"), /Retry-After/);
  await assert.rejects(fetchPage("/next"), /Retry-After/);
  assert.equal(times.length, 1);
  const repeated = mock(Array.from({ length: 3 }, () => new Response(null, { status: 429 })));
  assert.equal((await repeated.fetchPage("/")).response.status, 429);
  await assert.rejects(repeated.fetchPage("/next"), /429/);
  assert.equal(repeated.times.length, 3);
});
