import { EUROPE_BLOG_LOCALES } from "../data/europe-blog/types";

// Static hosting drops the server's frame-ancestors header. Run this fixed
// fallback before the body is painted. Never navigate or read a parent window.
export const STATIC_FRAME_GUARD = `if (self !== top && ["clinigaeducation.com","www.clinigaeducation.com"].includes(location.hostname)) {
  document.documentElement.inert = true;
  document.documentElement.style.setProperty("display", "none", "important");
}`;

// Strict Content-Security-Policy for blog pages.
//
// Blog article bodies come from Wix and may be machine-translated. The HTML is
// sanitized server-side; this policy is the second layer. Advertising origins
// are intentionally excluded so no third-party ad script or tracking frame can
// run on the consulting site.

const IMAGE_ORIGINS = [
  "https://static.wixstatic.com",
  "https://*.wixmp.com",
  "https://*.wixstatic.com",
  "https://upload.wikimedia.org",
  "https://thumb.wikimedia.org",
  "https://i.ytimg.com",
  "https://media0.giphy.com",
  "https://media4.giphy.com",
];

const FRAME_ORIGINS = ["https://www.youtube-nocookie.com", "https://player.vimeo.com"];

// These directives also work in a meta policy on GitHub Pages. Keep script,
// connect and frame origins in the feature-specific policies: checkout srcdoc
// and consented advertising need their own reviewed allowlists.
export const BASELINE_CSP =
  "base-uri 'self'; object-src 'none'; script-src-attr 'none'; upgrade-insecure-requests";

export function baselineCspMeta(): { httpEquiv: string; content: string } {
  return { httpEquiv: "Content-Security-Policy", content: BASELINE_CSP };
}

export function isBlogPath(pathname: string): boolean {
  const [, first, second] = pathname.split("/");
  return (
    first === "blog" || (second === "blog" && EUROPE_BLOG_LOCALES.some((lang) => lang === first))
  );
}

export function buildBlogCsp(supabaseUrlInput?: string): string {
  const supabaseUrl =
    supabaseUrlInput ??
    (typeof process !== "undefined" ? process.env["VITE_SUPABASE_URL"] : "") ??
    "";
  const supabaseOrigins = supabaseUrl ? [supabaseUrl, supabaseUrl.replace(/^https:/, "wss:")] : [];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'"],
    "script-src-attr": ["'none'"],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "style-src-attr": ["'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...IMAGE_ORIGINS],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "connect-src": [
      "'self'",
      ...supabaseOrigins,
      "https://api.openalex.org",
      "https://ai.gateway.lovable.dev",
    ],
    "frame-src": ["'self'", ...FRAME_ORIGINS],
    "media-src": ["'self'", "https://static.wixstatic.com"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "upgrade-insecure-requests": [],
  };
  return Object.entries(directives)
    .map(([key, values]) => [key, ...values].join(" "))
    .join("; ");
}

export function blogCspMeta(): { httpEquiv: string; content: string } {
  return {
    httpEquiv: "Content-Security-Policy",
    content: buildBlogCsp(import.meta.env.VITE_SUPABASE_URL as string | undefined),
  };
}
