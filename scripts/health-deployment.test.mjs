import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { checkHealthFunctions } from "./check-health-functions.mjs";

function readinessHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin, "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff",
  };
}

test("health deployment names only the two read-only functions and fixed production backend", async () => {
  const workflow = await readFile(new URL("../.github/workflows/supabase-health.yml", import.meta.url), "utf8");
  assert.match(workflow, /functions deploy iyzico-health portal-commerce-health\s+--remote=brxntrrfbodanpckhfgm --use-api --no-verify-jwt --yes/);
  assert.doesNotMatch(workflow, /secrets set|db push|migration up|STRIPE_SECRET|STRIPE_RESTRICTED|api\.stripe|webhook_endpoints|--prune|supabase-production\.yml/);
  assert.match(workflow, /Missing repository secret SUPABASE_ACCESS_TOKEN/);
  assert.match(workflow, /branches: \[main\]/);
});

test("readiness checks accept configured=false without financial activation", async () => {
  const calls = [];
  const result = await checkHealthFunctions(async (url, init) => {
    calls.push({ url, method: init.method || "GET" });
    const origin = init.headers.Origin;
    const status = origin === "https://unrelated.example" ? 403 : init.method === "OPTIONS" ? 204 : init.method === "POST" ? 405 : 200;
    const identity = url.endsWith("/iyzico-health") ? { provider: "iyzico" } : { service: "portal-commerce" };
    return new Response(status === 204 ? null : JSON.stringify({ ok: true, configured: false, ...identity }), {
      status, headers: readinessHeaders(origin),
    });
  });
  assert.equal(result.length, 10);
  assert.ok(calls.every(({ url }) => /^https:\/\/brxntrrfbodanpckhfgm\.supabase\.co\/functions\/v1\/(iyzico-health|portal-commerce-health)$/.test(url)));
  assert.ok(result.filter(({ method, status }) => method === "GET" && status === 200).every(({ configured }) => configured === false));
});

test("a missing function fails deployment verification instead of reporting ready", async () => {
  await assert.rejects(checkHealthFunctions(async () => new Response(null, { status: 404 })), /HTTP 404/);
});

test("a different provider cannot establish readiness", async () => {
  await assert.rejects(checkHealthFunctions(async (_, init) =>
    Response.json({ ok: true, configured: true, service: "other" }, {
      headers: readinessHeaders(init.headers.Origin),
    })), /invalid readiness response/);
});

test("a cached or mislabelled response cannot establish readiness", async () => {
  for (const key of ["Content-Type", "Cache-Control", "X-Content-Type-Options"]) {
    await assert.rejects(checkHealthFunctions(async (_, init) => {
      const headers = readinessHeaders(init.headers.Origin);
      delete headers[key];
      return new Response(JSON.stringify({ ok: true, provider: "iyzico", configured: true }), { headers });
    }), /invalid readiness headers/);
  }
});
