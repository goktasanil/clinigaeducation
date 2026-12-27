import { createElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, it, expect } from "vitest";
import { LANGUAGES, setLanguage } from "@/i18n";
import { StudentListingDraft } from "./StudentListingDraft";
import { advertiserCopy } from "./advertiser-copy";

afterEach(async () => {
  await setLanguage("tr");
});
describe("Student listing enquiries", () => {
  it.each(LANGUAGES)(
    "keeps the enquiry collapsed and includes custom options for $code",
    async ({ code }) => {
      await setLanguage(code);
      const client = new QueryClient();
      const html = renderToStaticMarkup(
        createElement(
          QueryClientProvider,
          { client },
          createElement(StudentListingDraft, {
            countryCode: "DE",
            city: "Berlin",
            category: "housing",
          }),
        ),
      );
      expect(html).toMatch(/<details[^>]*id="ilan-talebi"[^>]*><summary>/);
      expect(html).not.toMatch(/<details[^>]* open/);
      expect(html.match(/<select\b/g)).toHaveLength(3);
      expect(html.match(/<option value="__other__"/g)).toHaveLength(3);
      expect(html).toContain(advertiserCopy(code).categories.at(-1));
      expect(html).toContain('value="DE" selected');
      expect(html).toContain('value="Berlin" selected');
      expect(html).toContain('value="housing" selected');
      expect(html).toContain("clinigaeducation@gmail.com");
      expect(client.isFetching()).toBe(0);
    },
  );
});
