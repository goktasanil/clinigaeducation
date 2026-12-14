import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { BASELINE_CSP, STATIC_FRAME_GUARD, baselineCspMeta, buildBlogCsp, isBlogPath } from "./csp";
import { EUROPE_BLOG_LOCALES } from "../data/europe-blog/types";
import { europeBlogHead } from "./europe-blog";
import { withBaselineSecurityHeaders } from "./security-headers";
import { renderErrorPage } from "./error-page";

describe("response security boundaries", () => {
  it.each([
    ["clinigaeducation.com", true, true],
    ["www.clinigaeducation.com", true, true],
    ["www.clinigaeducation.com", false, false],
    ["preview.example", true, false],
  ] as const)("sets the static frame fallback on %s framed=%s", (hostname, framed, blocked) => {
    const self = {};
    const changes: string[][] = [];
    const root = { inert: false, style: { setProperty: (...args: string[]) => changes.push(args) } };
    runInNewContext(STATIC_FRAME_GUARD, {
      self, top: framed ? {} : self, location: { hostname }, document: { documentElement: root },
    });
    expect(root.inert).toBe(blocked);
    expect(changes).toEqual(blocked ? [["display", "none", "important"]] : []);
  });

  it.each(EUROPE_BLOG_LOCALES)("protects the %s journal on static and server hosts", (locale) => {
    for (const suffix of ["", "/", "/guide", "/archive/example/"]) {
      expect(isBlogPath(`/${locale}/blog${suffix}`)).toBe(true);
    }
    const policy = europeBlogHead(locale).meta.find((tag) => "httpEquiv" in tag);
    expect(policy?.content).toContain("form-action 'self'");
    expect(policy?.content).toContain("https://upload.wikimedia.org");
    expect(policy?.content).toContain("https://thumb.wikimedia.org");
    expect(policy?.content).not.toContain("googlesyndication");
  });

  it("preserves the legacy blog boundary without including other routes", () => {
    expect(isBlogPath("/blog/article")).toBe(true);
    for (const path of ["/tr/blogger", "/portal/blog", "/auth", "/blogging", "/"]) {
      expect(isBlogPath(path)).toBe(false);
    }
  });

  it("preserves an error response while preventing framing and object embedding", async () => {
    const secured = withBaselineSecurityHeaders(
      new Response("missing", { status: 404, headers: { "x-audit-id": "example" } }),
      "https://www.clinigaeducation.com/missing",
    );
    expect(secured.status).toBe(404);
    expect(await secured.text()).toBe("missing");
    expect(secured.headers.get("x-audit-id")).toBe("example");
    expect(secured.headers.get("x-content-type-options")).toBe("nosniff");
    expect(secured.headers.get("x-frame-options")).toBe("DENY");
    expect(secured.headers.get("content-security-policy")).toContain("object-src 'none'");
    expect(secured.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });

  it("retains the blog's restrictive source policy when applying baseline protection", () => {
    const blogPolicy = buildBlogCsp("https://example.supabase.co");
    const secured = withBaselineSecurityHeaders(
      new Response("article", { headers: { "Content-Security-Policy": blogPolicy } }),
      "https://clinigaeducation.com/blog/example",
    );
    const policies = secured.headers.get("content-security-policy")?.split(", ");
    expect(policies).toHaveLength(2);
    expect(policies?.[0]).toBe(blogPolicy);
    expect(policies?.[1]).toBe(`${BASELINE_CSP}; frame-ancestors 'none'`);
  });

  it("does not break editor framing on noncanonical preview hosts", () => {
    const secured = withBaselineSecurityHeaders(
      new Response("preview"),
      "https://example.lovable.app/",
    );
    expect(secured.headers.get("x-frame-options")).toBeNull();
    expect(secured.headers.get("content-security-policy")).toBe(BASELINE_CSP);
  });

  it("keeps the catastrophic error retry compatible with the event-attribute restriction", () => {
    const html = renderErrorPage("aud_0123456789abcdef");
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    expect(html).toContain('id="retry-page"');
    expect(html).toContain('addEventListener("click"');
  });

  it("ships the supported browser protections to static pages without ineffective frame directives", () => {
    const meta = baselineCspMeta();
    expect(meta.httpEquiv).toBe("Content-Security-Policy");
    expect(meta.content).toContain("base-uri 'self'");
    expect(meta.content).toContain("script-src-attr 'none'");
    expect(meta.content).not.toContain("frame-ancestors");
    expect(meta.content).not.toContain("default-src");
  });
});
