import europe from "@/data/europe-blog/generated/catalog.json";
import type { GlobalCitySearchResult, OpenAlexInstitution } from "./global-catalog-browser";

type SnapshotCity = {
  name: string;
  aliases?: string[];
  geonameId: number | null;
  latitude: number | null;
  longitude: number | null;
  region?: string;
  institutions: [string, string, string | null, string[]?][];
};

type Snapshot = {
  countryCode: string;
  country: string;
  partial?: boolean;
  cities: SnapshotCity[];
  additional?: [string, number, number, number][];
};

const supported = new Set(europe.map(({ code }) => code));
const snapshots = new Map<string, Promise<Snapshot | null>>();

function isPoint(latitude: unknown, longitude: unknown): boolean {
  return (
    typeof latitude === "number" &&
    Math.abs(latitude) <= 90 &&
    typeof longitude === "number" &&
    Math.abs(longitude) <= 180
  );
}

async function readSnapshot(code: string): Promise<Snapshot | null> {
  const response = await fetch(`${import.meta.env.BASE_URL}catalog/europe/${code}.json`, {
    signal: AbortSignal.timeout(12_000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return null;
  const data: Snapshot = await response.json();
  if (
    data?.countryCode !== code ||
    typeof data.country !== "string" ||
    !Array.isArray(data.cities) ||
    !data.cities.every(
      (city) =>
        typeof city?.name === "string" &&
        city.name.trim() &&
        Array.isArray(city.institutions) &&
        city.institutions.every(
          (row) =>
            Array.isArray(row) &&
            /^I\d+$/.test(row[0]) &&
            typeof row[1] === "string" &&
            row[1].trim() &&
            (!row[3] ||
              (Array.isArray(row[3]) &&
                row[3].every((alias: unknown) => typeof alias === "string"))),
        ) &&
        (!city.aliases ||
          (Array.isArray(city.aliases) && city.aliases.every((a) => typeof a === "string"))),
    ) ||
    (data.additional &&
      (!Array.isArray(data.additional) ||
        !data.additional.every(
          (row) =>
            Array.isArray(row) &&
            typeof row[0] === "string" &&
            row[0].trim() &&
            isPoint(row[2], row[3]),
        )))
  )
    return null;
  return data;
}

/** Fetch only the selected country. A missing static asset (including a 200 SPA
 * fallback) must not turn a failed lookup into a successful empty catalogue. */
export function educationSnapshot(code: string): Promise<Snapshot | null> {
  if (!supported.has(code)) return Promise.resolve(null);
  const cached = snapshots.get(code);
  if (cached) return cached;
  if (snapshots.size >= 6) snapshots.delete(snapshots.keys().next().value!);
  const request = readSnapshot(code).catch(() => null);
  snapshots.set(code, request);
  void request.then((result) => {
    if (!result && snapshots.get(code) === request) snapshots.delete(code);
  });
  return request;
}

export function snapshotCities(data: Snapshot): GlobalCitySearchResult {
  const key = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const names = new Set([
    ...data.cities.map((city) => key(city.name)),
    ...(data.additional || []).map(([name]) => key(name)),
  ]);
  const cities: GlobalCitySearchResult["cities"] = data.cities.map((city) => {
    const mapped = isPoint(city.latitude, city.longitude);
    return {
      name: city.name,
      aliases: city.aliases?.filter((name) => !names.has(key(name))) ?? [],
      institutionCount: new Set(city.institutions.map(([id]) => id)).size,
      geonameId: city.geonameId ?? null,
      latitude: mapped ? city.latitude : null,
      longitude: mapped ? city.longitude : null,
      population: 0,
    };
  });
  for (const [name, geonameId, latitude, longitude] of data.additional || []) {
    cities.push({ name, geonameId, latitude, longitude, institutionCount: 0, population: 0 });
  }
  return { cities, requiresQuery: false, partial: data.partial !== false };
}

/** Preserve the public provider ID for verified program lookup. City coordinates
 * describe an overview, never the campus or a particular building. */
export function snapshotRows(data: Snapshot, names: string[]) {
  // Exact selection wins: a settlement can share its name with a translated
  // alias of a different city (e.g. Padova district and Padua).
  if (data.additional?.some(([name]) => names[0] === name))
    return { rows: [], partial: data.partial !== false };
  const matches = (value: string) =>
    names.some((name) => name.localeCompare(value, "en", { sensitivity: "base" }) === 0);
  const exact = data.cities.filter((city) => names.includes(city.name));
  const cities = exact.length
    ? exact
    : data.cities.filter((city) => matches(city.name) || city.aliases?.some(matches));
  if (!cities.length && !data.additional?.some(([name]) => names.includes(name))) return null;
  const rows: OpenAlexInstitution[] = [];
  for (const city of cities) {
    for (const [id, name, url, aliases] of city.institutions) {
      rows.push({
        id: "https://openalex.org/" + id,
        display_name: name,
        type: "education",
        country_code: data.countryCode,
        homepage_url: url ?? undefined,
        display_name_alternatives: aliases,
        geo: {
          city: city.name,
          country: data.country,
          country_code: data.countryCode,
          region: city.region,
          latitude: city.latitude,
          longitude: city.longitude,
        },
      });
    }
  }
  return { rows, partial: data.partial !== false };
}
