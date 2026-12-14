import { createHash } from "node:crypto";

const ROBOTS_META = /<meta name="robots" content="[^"]*"\s*\/?>/i;
const HOME_CANONICAL =
  /\s*<link rel="canonical" href="https:\/\/www\.clinigaeducation\.com\/"\s*\/?>/i;

/** Refuse empty or incomplete worker output even when the HTTP status is 200. */
export function validatedPageBody(route, bytes) {
  const body = Buffer.from(bytes);
  const text = body.toString("utf8").trimEnd();
  const complete =
    route === "/sitemap.xml"
      ? /<urlset\b/.test(text) && text.includes("<loc>") && text.endsWith("</urlset>")
      : /<html\b/i.test(text) && /<body\b/i.test(text) && /<\/body>\s*<\/html>$/i.test(text);
  if (!complete) throw new Error("Incomplete static response for " + route);
  return body;
}

/**
 * GitHub Pages serves aliases as HTML. Let crawlers process the immediate
 * refresh as a permanent move by omitting a conflicting noindex directive.
 */
export function buildRedirectHtml(path, language = "tr") {
  const origin = "https://www.clinigaeducation.com";
  const target = new URL(path, origin);
  if (
    target.origin !== origin ||
    target.username ||
    target.password ||
    !path.startsWith("/") ||
    target.pathname.startsWith("//")
  )
    throw new Error("Static redirects must stay on the canonical site.");
  const labels = {
    tr: "Yazıya yönlendiriliyorsunuz",
    en: "Continue to the article",
    de: "Weiter zum Artikel",
    es: "Continuar al artículo",
    it: "Vai all’articolo",
    fr: "Accéder à l’article",
    hi: "लेख पर जाएँ",
    ar: "انتقل إلى المقال",
    ru: "Перейти к статье",
    zh: "阅读文章",
  };
  const locale = Object.hasOwn(labels, language) ? language : "tr";
  const escape = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const relative = target.pathname.endsWith("/") ? target.pathname : `${target.pathname}/`;
  const scriptPath = JSON.stringify(relative).replaceAll("<", "\\u003c");
  // Standalone aliases never load the app shell. Permit only this exact redirect.
  const script = `location.replace(${scriptPath}+location.search+location.hash)`;
  const digest = createHash("sha256").update(script).digest("base64");
  const policy = `default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-${digest}'; script-src-attr 'none'; upgrade-insecure-requests`;
  return `<!doctype html><html lang="${locale}"${locale === "ar" ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${labels[locale]} | CliniGA Education</title><link rel="canonical" href="${escape(origin + relative)}"><meta http-equiv="refresh" content="0;url=${escape(relative)}"><script>${script}</script></head><body><p><a href="${escape(relative)}">${labels[locale]}</a></p></body></html>`;
}

/**
 * Keep the GitHub Pages SPA fallback useful for client-side routing without
 * advertising unknown URLs as an indexable copy of the homepage.
 */
export function buildNotFoundHtml(homepageHtml) {
  if (!ROBOTS_META.test(homepageHtml)) {
    throw new Error("Homepage HTML is missing the expected robots meta tag.");
  }
  if (!HOME_CANONICAL.test(homepageHtml)) {
    throw new Error("Homepage HTML is missing the expected canonical link.");
  }

  return homepageHtml
    .replace(ROBOTS_META, '<meta name="robots" content="noindex, follow">')
    .replace(HOME_CANONICAL, "");
}
