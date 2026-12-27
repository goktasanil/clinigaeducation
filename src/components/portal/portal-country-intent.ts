import { ISO_COUNTRY_CODES } from "@/data/portal";

/** Only the public discovery entry accepts a country hint, and never after a reset. */
export function portalCountryIntent(
  { pathname, search, hash }: Pick<Location, "pathname" | "search" | "hash">,
  resetKey: number,
) {
  if (resetKey !== 0 || !/^\/portal\/?$/.test(pathname) || hash !== "#kesfet") return "";
  const values = new URLSearchParams(search).getAll("country");
  return values.length === 1 && ISO_COUNTRY_CODES.includes(values[0]) ? values[0] : "";
}
