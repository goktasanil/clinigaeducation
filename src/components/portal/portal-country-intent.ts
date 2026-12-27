import { ISO_COUNTRY_CODES } from "@/data/portal";
import catalog from "@/data/europe-blog/generated/catalog.json";
import {
  resolvePortalMapFocus,
  type PortalMapFocus,
  type PortalMapTarget,
} from "@/data/portal-map-locations";

const guideCodes = new Set(catalog.map(({ code }) => code));

/** Preserve the serialized locale ordering and the exact list supported by discovery. */
export function portalCountryGroups(countries: { code: string; name: string }[]) {
  return {
    europe: countries.filter(({ code }) => guideCodes.has(code)),
    other: countries.filter(({ code }) => !guideCodes.has(code)),
    guidesOnly: catalog.filter(({ code }) => !ISO_COUNTRY_CODES.includes(code)),
  };
}

/** Europe's overview is a camera position, never a marker or an inferred location. */
export function portalCamera(focus: PortalMapFocus, width: number): PortalMapTarget {
  if (focus.countryCode === "XK" && focus.level === "country")
    return { center: [20.9, 42.6], zoom: 6.5, precision: "country" };
  if (focus.level !== "world") return resolvePortalMapFocus(focus);
  return {
    center: [15, 52],
    zoom: width < 540 ? 1.95 : width < 900 ? 2.35 : 2.65,
    precision: "world",
  };
}

/** Only the public discovery entry accepts a country hint, and never after a reset. */
export function portalCountryIntent(
  { pathname, search, hash }: Pick<Location, "pathname" | "search" | "hash">,
  resetKey: number,
) {
  if (resetKey !== 0 || !/^\/portal\/?$/.test(pathname) || hash !== "#kesfet") return "";
  const values = new URLSearchParams(search).getAll("country");
  return values.length === 1 && (ISO_COUNTRY_CODES.includes(values[0]) || values[0] === "XK")
    ? values[0]
    : "";
}
