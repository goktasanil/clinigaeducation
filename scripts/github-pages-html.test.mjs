import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import { buildNotFoundHtml, buildRedirectHtml, validatedPageBody } from "./github-pages-html.mjs";

test("static capture preserves complete documents and rejects empty or partial output", () => {
  const route = "/tr/blog";
  const page = Buffer.from('<!doctype html><html lang="tr"><body>İçerik</body></html>\n');
  const map = Buffer.from("<urlset><url><loc>https://example.org/</loc></url></urlset>\n");
  assert.deepEqual(validatedPageBody(route, page), page);
  assert.deepEqual(validatedPageBody("/sitemap.xml", map), map);
  for (const bad of [Buffer.alloc(0), page.subarray(0, -10), map]) {
    assert.throws(() => validatedPageBody(route, bad), /Incomplete static response for \/tr\/blog/);
  }
  for (const bad of [Buffer.alloc(0), map.subarray(0, -5), page, Buffer.from("<urlset></urlset>")]) {
    assert.throws(() => validatedPageBody("/sitemap.xml", bad), /Incomplete static response/);
  }
});

test("marks the GitHub Pages fallback noindex and removes the homepage canonical", () => {
  const homepageHtml = `<!doctype html><html><head>
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://www.clinigaeducation.com/" />
  </head><body><div id="root"></div></body></html>`;

  const notFoundHtml = buildNotFoundHtml(homepageHtml);

  assert.match(notFoundHtml, /<meta name="robots" content="noindex, follow">/);
  assert.doesNotMatch(notFoundHtml, /rel="canonical"/);
  assert.match(notFoundHtml, /<div id="root"><\/div>/);
});

test("fails closed when the expected homepage SEO tags change", () => {
  assert.throws(
    () => buildNotFoundHtml("<html><head></head></html>"),
    /missing the expected robots meta tag/,
  );
});

test("static legacy aliases signal a permanent redirect without noindex or hydration", () => {
  const target = "/tr/blog/archive/%C3%A7ekya-rehberi/";
  const html = buildRedirectHtml(target.slice(0, -1), "tr");
  assert.match(html, /<html lang="tr">/);
  assert.ok(html.includes(`href="https://www.clinigaeducation.com${target}"`));
  assert.ok(html.includes(`content="0;url=${target}"`));
  assert.ok(
    html.includes(`location.replace(${JSON.stringify(target)}+location.search+location.hash)`),
  );
  assert.doesNotMatch(html, /noindex/i);
  assert.doesNotMatch(html, /react|module|hydrate|__TSR/i);
});

test("static redirects reject external targets and safely encode HTML attributes", () => {
  assert.throws(() => buildRedirectHtml("//evil.example/path"), /canonical site/);
  assert.throws(() => buildRedirectHtml("/old/..//example.org/path"), /canonical site/);
  assert.throws(() => buildRedirectHtml("https://evil.example/path"), /canonical site/);
  assert.throws(() => buildRedirectHtml("javascript:alert(1)"), /canonical site/);
  const html = buildRedirectHtml('/en/blog/archive/a&b<test>"', "en");
  assert.ok(html.includes("a&amp;b%3Ctest%3E%22"));
  assert.doesNotMatch(html, /<test>/);
});

test("redirect policy precedes refresh and permits only the generated inline script", () => {
  for (const path of ["/tr/blog", "/de/blog/archive/a&b", "/ar/blog/%D8%A7"]) {
    const html = buildRedirectHtml(path);
    const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    const scripts = Array.from(html.matchAll(/<script>([^<]+)<\/script>/g));
    assert.equal(scripts.length, 1);
    const digest = createHash("sha256").update(scripts[0][1]).digest("base64");
    assert.ok(policy.includes(`script-src 'sha256-${digest}'`));
    assert.ok(policy.includes("default-src 'none'"));
    assert.ok(policy.includes("form-action 'none'"));
    assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/);
    assert.ok(html.indexOf(policy) < html.indexOf('http-equiv="refresh"'));
    assert.match(html, /name="referrer" content="no-referrer"/);
  }
});

test("archive redirects retain the article language and reading direction", () => {
  for (const locale of ["tr", "en", "de", "fr", "es", "it", "hi", "ar", "ru", "zh"]) {
    const html = buildRedirectHtml(`/${locale}/blog/archive/example`, locale);
    assert.ok(html.includes(`<html lang="${locale}"`));
    assert.equal(html.includes('dir="rtl"'), locale === "ar");
  }
});
