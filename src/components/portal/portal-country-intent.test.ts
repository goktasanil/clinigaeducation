import { describe, expect, it } from "vitest";
import { ISO_COUNTRY_CODES, getCountries } from "@/data/portal";
import { resolvePortalMapFocus } from "@/data/portal-map-locations";
import { portalCountryIntent, portalCountryGroups, portalCamera } from "./portal-country-intent";
import { discoveryLabels } from "./discovery-labels";

const intent = (href: string, resetKey = 0) =>
  portalCountryIntent(new URL(href, "https://example.invalid"), resetKey);

describe("public discovery country links", () => {
  it("accepts supported ISO codes including the static site's trailing slash", () => {
    for (const code of ISO_COUNTRY_CODES) {
      expect(intent(`/portal?country=${code}#kesfet`)).toBe(code);
    }
    expect(intent("/portal/?country=DE#kesfet")).toBe("DE");
    expect(intent("/portal/?country=XK#kesfet")).toBe("XK");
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
    "/portal?country=ZZ#kesfet",
    "/portal?country=DE&country=FR#kesfet",
    "/portal?country=DE%20#kesfet",
    "/portal?country=de#kesfet",
  ])("ignores unsupported or ambiguous hints in %s", (href) => {
    expect(intent(href)).toBe("");
  });
});

describe("European discovery", () => {
  it.each(["tr", "en", "ar", "ru", "de", "fr", "it", "es", "pt", "zh"])(
    "retains all searchable destinations and separates guide-only entries in %s",
    (locale) => {
      const countries = getCountries(locale);
      const { europe, other, guidesOnly } = portalCountryGroups(countries);
      expect(europe).toHaveLength(51);
      expect(other).toHaveLength(198);
      expect(guidesOnly.map(({ code }) => code)).toEqual(["XK"]);
      expect([...europe, ...other].map(({ code }) => code).sort()).toEqual(
        [...ISO_COUNTRY_CODES].sort(),
      );
      expect(europe.some(({ code }) => code === "TR")).toBe(true);
      expect(other.some(({ code }) => code === "US")).toBe(true);
      expect(discoveryLabels(locale).other).not.toEqual(discoveryLabels(locale).europe);
    },
  );
  it("opens on Europe and preserves actual location data when zooming into a selection", () => {
    const small = portalCamera({ level: "world" }, 360);
    const large = portalCamera({ level: "world" }, 1200);
    expect(small.center).toEqual([15, 52]);
    expect(small.zoom).toBeLessThan(large.zoom);
    expect(large.precision).toBe("world");
    for (const countryCode of ["US", "DE", "IT", "TR"]) {
      const focus = { level: "country" as const, countryCode };
      expect(portalCamera(focus, 1100)).toEqual(resolvePortalMapFocus(focus));
    }
  });
});
