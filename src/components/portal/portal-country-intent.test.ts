import { describe, expect, it } from "vitest";
import { ISO_COUNTRY_CODES } from "@/data/portal";
import { portalCountryIntent } from "./portal-country-intent";

const intent = (href: string, resetKey = 0) =>
  portalCountryIntent(new URL(href, "https://example.invalid"), resetKey);

describe("public discovery country links", () => {
  it("accepts supported ISO codes including the static site's trailing slash", () => {
    for (const code of ISO_COUNTRY_CODES) {
      expect(intent(`/portal?country=${code}#kesfet`)).toBe(code);
    }
    expect(intent("/portal/?country=DE#kesfet")).toBe("DE");
  });

  it("leaves the visitor in control after clearing the selection", () => {
    expect(intent("/portal?country=FR#kesfet", 1)).toBe("");
  });

  it.each([
    "/portal#kesfet",
    "/portal?country=DE",
    "/portal?country=IT#community",
    "/portal/workspace?country=IT#kesfet",
    "/quiz?country=IT#kesfet",
    "/portal?country=XK#kesfet",
    "/portal?country=ZZ#kesfet",
    "/portal?country=DE&country=FR#kesfet",
    "/portal?country=DE%20#kesfet",
    "/portal?country=de#kesfet",
  ])("ignores unsupported or ambiguous hints in %s", (href) => {
    expect(intent(href)).toBe("");
  });
});
