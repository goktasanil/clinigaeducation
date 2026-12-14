import { describe, expect, it } from "vitest";
import { escapeCsv } from "./csv";
import { renderAlertEmail } from "./sanitize-alert";

describe("admin exports", () => {
  it("keeps spreadsheet markers as text including localized variants", () => {
    for (const text of ["=1", " ＋1", "－1", "\u200b@value", "\ttext"]) {
      expect(escapeCsv(text)).toBe('"\'' + text + '"');
    }
  });

  it("preserves numbers, nulls and quoted multilingual labels", () => {
    expect(escapeCsv(-14)).toBe("-14");
    expect(escapeCsv(null)).toBe("");
    expect(escapeCsv('İtalya, "Roma";\nTR')).toBe('"İtalya, ""Roma"";\nTR"');
    expect(escapeCsv("Ankara")).toBe("Ankara");
  });

  it("escapes every notification field while retaining the template markup", () => {
    const field = '<study> & "quote"';
    const html = renderAlertEmail({
      count: 1, windowMinutes: 10, threshold: 1,
      firstAt: "2026-01-01", lastAt: "2026-01-01",
      samples: [{ source: field, auditId: field, postId: field, lang: field }],
      auditIds: [field],
      countsByAuditId: [{ auditId: field, count: 1 }],
      countsBySource: [{ source: field, count: 1 }],
    });
    expect(html).not.toContain(field);
    expect(html.match(/&lt;study&gt; &amp; &quot;quote&quot;/g)).toHaveLength(6);
    expect(html).toContain("<li><code>");
  });
});
