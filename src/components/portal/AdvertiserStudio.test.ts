import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, it, expect } from "vitest";
import { LANGUAGES, setLanguage } from "@/i18n";
import { SITE } from "@/data/site";
import { advertiserCopy, advertiserDraft } from "./advertiser-copy";
import { AdvertiserStudio } from "./AdvertiserStudio";

afterEach(async () => {
  await setLanguage("tr");
});

describe("Advertiser enquiries", () => {
  it.each(LANGUAGES)(
    "shows every destination and a clearly identified sample in $code",
    async ({ code }) => {
      await setLanguage(code);
      const t = advertiserCopy(code);
      const html = renderToStaticMarkup(createElement(AdvertiserStudio, {}));
      expect(html).toContain('id="reklam"');
      expect(html).toContain('href="#uyelik"');
      const disclosure = html.match(/<details open=""><summary>(.*?)<\/summary>(.*?)<\/details>/);
      expect(disclosure?.[1]).toContain(t.subject);
      expect(disclosure?.[2]).toContain(t.privacy);
      expect(disclosure?.[2]).toContain('<option value="5">' + t.categories.at(-1) + "</option>");
      expect(disclosure?.[2].match(/<label\b/g)).toHaveLength(7);
      expect(disclosure?.[2]).not.toContain("<figure");
      expect(html.match(/<figcaption>(.*?)<\/figcaption>/)?.[1]).toContain(t.preview);
      expect(html).toContain(t.brand);
      expect(html).toContain(t.category);
      expect(html).toContain(t.message);
      expect(html.match(/<label\b/g)).toHaveLength(7);
      expect(html.match(/<button type="submit"/g)).toHaveLength(2);
      // These are controls for a visitor's own enquiry. Generic banner slot
      // names can hide required fields and their privacy notice in browsers.
      expect(html).not.toMatch(/class="[^"]*\bad-(wide|sample)\b/);
      expect(html).toContain(t.copy);
      expect(html).toContain(t.draft);
      expect(html).toContain(t.privacy);
      expect(t.categories).toHaveLength(6);
      expect(html.match(/<option value="[A-Z]{2}"/g)).toHaveLength(52);
      expect(html.match(/type="date"/g)).toHaveLength(2);
      expect(html).not.toMatch(
        /<h1|undefined|mailto:|type="(?:tel|email|password)"|<form[^>]+action=/,
      );
    },
  );
  it("uses one recipient and preserves literal plus, accents and query-like text inside the body", () => {
    const { body, url } = advertiserDraft("Reklam talebi", [
      "Öğrenci A+B",
      "",
      "Akademi & Kampüs? #1 = 3%",
      "&bcc=example",
    ]);
    const target = new URL(url);
    expect(target.protocol).toBe("mailto:");
    expect(target.pathname).toBe(SITE.email);
    expect([...target.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(target.searchParams.get("body")).toBe(body);
    expect(body).toBe("Öğrenci A+B\r\nAkademi & Kampüs? #1 = 3%\r\n&bcc=example");
    expect(url).not.toContain("+");
  });
  it("normalizes locales and uses Turkish for unknown languages", () => {
    expect(advertiserCopy("ar-EG")).toBe(advertiserCopy("ar"));
    expect(advertiserCopy("constructor")).toBe(advertiserCopy("tr"));
  });
});
