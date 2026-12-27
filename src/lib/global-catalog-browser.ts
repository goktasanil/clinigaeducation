import { ISO_COUNTRY_CODES } from "@/data/portal";
import { getVerifiedInstitutions, getVerifiedPrograms } from "@/data/verified-education-catalog";

import { educationSnapshot, snapshotCities, snapshotRows } from "./education-snapshot";
import { readEducationPages, type CatalogFetcher } from "./openalex-pages";
import { starterIds } from "./starter-institution-ids";

const OPENALEX_BASE_URL = "https://api.openalex.org/";
const OPENALEX_MAILTO = "clinigaeducation@gmail.com";
const COUNTRY_CODES = new Set(ISO_COUNTRY_CODES);
const CITY_CACHE_MS = 10 * 60_000;

export type CatalogCoordinates = { latitude: number | null; longitude: number | null };

export type OpenAlexInstitution = {
  id?: string;
  display_name?: string;
  display_name_alternatives?: string[];
  type?: string;
  country_code?: string;
  homepage_url?: string;
  image_thumbnail_url?: string;
  works_count?: number;
  geo?: {
    city?: string;
    region?: string;
    country?: string;
    country_code?: string;
    latitude?: number | null;
    longitude?: number | null;
  };
};

export type CatalogInstitution = CatalogCoordinates & {
  id: string;
  name: string;
  type: string;
  searchAliases?: readonly string[];
  city: string;
  region: string;
  country: string;
  countryCode: string;
  homepageUrl: string | null;
  logoUrl: string | null;
  worksCount: number;
  source: "openalex" | "official";
  checkedAt?: string;
  coordinatePrecision?: "city" | "institution";
};

export type GlobalCitySearchResult = {
  cities: Array<
    CatalogCoordinates & {
      name: string;
      institutionCount: number;
      geonameId: number | null;
      population: number;
      aliases?: readonly string[];
      providerNames?: readonly string[];
    }
  >;
  requiresQuery?: boolean;
  partial?: boolean;
};

export type CatalogProgram = {
  directorySource?: string;
  id: string;
  program_name: string;
  degree_level: string | null;
  language: string | null;
  official_url: string | null;
  checkedAt?: string;
  source_checked_at?: string | null;
};

export function mergeVerifiedCatalogPrograms(...lists: CatalogProgram[][]): CatalogProgram[] {
  const programs = new Map<string, CatalogProgram>();
  for (const program of lists.flat()) {
    if (!program.program_name?.trim() || !program.official_url) continue;
    try {
      const source = new URL(program.official_url);
      if (!["https:", "http:"].includes(source.protocol)) continue;
    } catch {
      continue;
    }
    const key = [program.program_name, program.degree_level, program.language]
      .map((value) => (value || "").trim().toLocaleLowerCase())
      .join("|");
    if (!programs.has(key)) programs.set(key, program);
  }
  return [...programs.values()];
}

const cityCache = new Map<string, { until: number; value: Promise<GlobalCitySearchResult> }>();

export function normalizeCountryCode(value: string) {
  const countryCode = value.trim().toUpperCase();
  if (!COUNTRY_CODES.has(countryCode)) throw new Error("Invalid country code");
  return countryCode;
}

export function sameCatalogText(left: string, right: string) {
  return left.localeCompare(right, undefined, { sensitivity: "base" }) === 0;
}

export function catalogCoordinates(latitude: unknown, longitude: unknown): CatalogCoordinates {
  const latitudeNumber = typeof latitude === "number" ? latitude : NaN;
  const longitudeNumber = typeof longitude === "number" ? longitude : NaN;
  return Number.isFinite(latitudeNumber) &&
    latitudeNumber >= -90 &&
    latitudeNumber <= 90 &&
    Number.isFinite(longitudeNumber) &&
    longitudeNumber >= -180 &&
    longitudeNumber <= 180
    ? { latitude: latitudeNumber, longitude: longitudeNumber }
    : { latitude: null, longitude: null };
}

function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function normalizeCatalogInstitution(
  item: OpenAlexInstitution,
  countryCode: string,
  city: string,
): CatalogInstitution | null {
  const itemCountryCode = item.geo?.country_code || item.country_code || "";
  if (
    item.type !== "education" ||
    itemCountryCode.toUpperCase() !== countryCode ||
    (city && !sameCatalogText(item.geo?.city || "", city)) ||
    !/^https:\/\/openalex\.org\/I\d+$/.test(item.id || "") ||
    !item.display_name?.trim()
  ) {
    return null;
  }
  return {
    id: item.id!,
    name: item.display_name.trim(),
    searchAliases: item.display_name_alternatives?.filter((name) => typeof name === "string"),
    type: "education",
    city: item.geo?.city || "",
    region: item.geo?.region || "",
    country: item.geo?.country || "",
    countryCode,
    homepageUrl: safeUrl(item.homepage_url),
    logoUrl: safeUrl(item.image_thumbnail_url),
    worksCount: item.works_count || 0,
    source: "openalex",
    coordinatePrecision: "city",
    ...catalogCoordinates(item.geo?.latitude, item.geo?.longitude),
  };
}

async function fetchOpenAlex(path: string): Promise<unknown> {
  const url = new URL(path, OPENALEX_BASE_URL);
  url.searchParams.set("mailto", OPENALEX_MAILTO);
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return response.json();
    // One bounded retry for short-lived service errors. Never spin on a quota
    // or retry before a provider's explicit backoff window.
    const retryAfter = response.headers.get("retry-after");
    const seconds = retryAfter === null ? 1 : Number(retryAfter);
    if (
      attempt ||
      (response.status !== 429 && response.status < 500) ||
      !Number.isFinite(seconds) ||
      seconds < 0 ||
      seconds > 3
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, Math.max(500, seconds * 1000)));
  }
  throw new Error("Global catalog temporarily unavailable");
}

/**
 * OpenAlex's geo.city grouping is geographic. Its search= parameter searches
 * institution names and must not be used as a substitute for a city filter.
 * Reference: https://help.openalex.org/data/institutions/#geo and
 * https://help.openalex.org/api/grouping/ (cursor paging for city groups).
 */
export async function loadCountryCatalogCities(
  countryInput: string,
  fetchCatalog: CatalogFetcher,
): Promise<GlobalCitySearchResult> {
  const countryCode = normalizeCountryCode(countryInput);
  const cities = new Map<string, GlobalCitySearchResult["cities"][number]>();
  const seenCursors = new Set<string>();
  let cursor: string | null = "*";
  let partial = false;
  do {
    if (seenCursors.has(cursor) || seenCursors.size >= 50) {
      throw new Error("Country city catalogue could not be fully loaded");
    }
    seenCursors.add(cursor);
    const params = new URLSearchParams({
      filter: `country_code:${countryCode.toLowerCase()},type:education`,
      group_by: "geo.city",
      per_page: "200",
      cursor,
    });
    const payload = (await fetchCatalog(`institutions?${params.toString()}`)) as {
      meta?: { next_cursor?: string | null; count?: number };
      group_by?: Array<{ key?: string; key_display_name?: string; count?: number }>;
    };
    if (!Array.isArray(payload.group_by)) throw new Error("Invalid city catalogue response");
    for (const group of payload.group_by) {
      const name = (group.key_display_name || group.key || "").trim();
      if (!name || name === "unknown") continue;
      cities.set(name, {
        name,
        institutionCount: group.count || 0,
        providerNames: [name],
        geonameId: null,
        population: 0,
        latitude: null,
        longitude: null,
      });
    }
    cursor = payload.meta?.next_cursor || null;
    const expected = payload.meta?.count;
    const covered = [...cities.values()].reduce((total, city) => total + city.institutionCount, 0);
    // Public OpenAlex cursor continuation now requires an API key. Switch to
    // ordinary ID-sorted pages for large countries, or when totals disagree.
    if (
      (cursor && (fetchCatalog === fetchOpenAlex || payload.group_by.length >= 200)) ||
      (!cursor &&
        ((typeof expected === "number" && covered !== expected) ||
          (expected === undefined && payload.group_by.length >= 200)))
    ) {
      try {
        const list = await readEducationPages(countryCode, undefined, fetchCatalog);
        partial = list.partial || (expected !== undefined && expected !== list.rows.length);
        const counts = new Map<string, number>();
        for (const item of list.rows) {
          const name = item.geo?.city?.trim();
          if (!name || name === "unknown") {
            partial = true;
            continue;
          }
          counts.set(name, (counts.get(name) || 0) + 1);
        }
        for (const [name, count] of counts) {
          cities.set(name, {
            name,
            providerNames: [name],
            institutionCount: Math.max(cities.get(name)?.institutionCount || 0, count),
            geonameId: null,
            population: 0,
            latitude: null,
            longitude: null,
          });
        }
      } catch (error) {
        if (!cities.size) throw error;
        partial = true;
      }
      break;
    }
  } while (cursor);
  return {
    cities: [...cities.values()].sort((left, right) =>
      left.name.localeCompare(right.name, undefined, { sensitivity: "base" }),
    ),
    requiresQuery: false,
    partial,
  };
}

export function filterCountryCatalogCities(
  result: GlobalCitySearchResult,
  query = "",
): GlobalCitySearchResult {
  const term = query.trim().toLocaleLowerCase().slice(0, 80);
  return {
    ...result,
    cities: term
      ? result.cities.filter((city) =>
          [city.name, ...(city.aliases || [])].some((value) =>
            value.toLocaleLowerCase().includes(term),
          ),
        )
      : result.cities,
  };
}

export function getStarterCatalogInstitutions(
  countryCode: string,
  city = "",
  query = "",
): CatalogInstitution[] {
  return getVerifiedInstitutions(countryCode, city, query).map((institution) => ({
    ...institution,
    region: "",
    logoUrl: null,
    worksCount: 0,
  }));
}

export function getStarterCatalogCities(countryCode: string): GlobalCitySearchResult {
  const cities: GlobalCitySearchResult["cities"] = [];
  for (const institution of getVerifiedInstitutions(countryCode)) {
    const found = cities.find((city) => sameCatalogText(city.name, institution.city));
    if (found) {
      found.institutionCount += 1;
      if (found.latitude === null && institution.latitude !== null) {
        found.latitude = institution.latitude;
        found.longitude = institution.longitude;
      }
      found.aliases = [...new Set([...(found.aliases || []), ...institution.cityAliases])];
    } else {
      cities.push({
        name: institution.city,
        institutionCount: 1,
        geonameId: null,
        population: 0,
        latitude: institution.latitude,
        longitude: institution.longitude,
        aliases: institution.cityAliases,
      });
    }
  }
  return { cities, requiresQuery: false, partial: true };
}

export function matchesCatalogCity(city: GlobalCitySearchResult["cities"][number], name: string) {
  return [city.name, ...(city.aliases || [])].some((value) => sameCatalogText(value, name));
}

export function mergeCatalogCities(
  live: GlobalCitySearchResult | undefined,
  starter: GlobalCitySearchResult,
): GlobalCitySearchResult {
  const cities = starter.cities.map((city) => ({ ...city }));
  // A country snapshot can include thousands of settlements. Only the
  // handful of curated cities have aliases that need matching here.
  // Keep this index immutable: a provider alias for Milan is "mirano", but
  // Mirano is a real, separate town. Never recursively merge provider aliases.
  const cityKey = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const curated = new Map(
    starter.cities.flatMap((city, index) =>
      [city.name, ...(city.aliases || [])].map((name) => [cityKey(name), cities[index]] as const),
    ),
  );
  const byName = new Map(cities.map((city) => [city.name, city]));
  for (const item of live?.cities || []) {
    const match = byName.get(item.name) || curated.get(cityKey(item.name));
    if (match) {
      match.institutionCount = Math.max(match.institutionCount, item.institutionCount);
      match.latitude = match.latitude ?? item.latitude;
      match.longitude = match.longitude ?? item.longitude;
      match.geonameId ??= item.geonameId;
      match.providerNames = [
        ...new Set([...(match.providerNames || []), ...(item.providerNames || [])]),
      ];
      match.aliases = [...new Set([...(match.aliases || []), item.name, ...(item.aliases || [])])];
    } else {
      const next = { ...item };
      byName.set(item.name, next);
      cities.push(next);
    }
  }
  return {
    cities: cities.sort((left, right) => left.name.localeCompare(right.name)),
    requiresQuery: false,
    partial: live?.partial ?? !live,
  };
}

export async function searchCatalogCitiesWithFallback(
  countryCode: string,
  fetchCatalog: CatalogFetcher,
): Promise<GlobalCitySearchResult> {
  const starter = getStarterCatalogCities(normalizeCountryCode(countryCode));
  try {
    return mergeCatalogCities(await loadCountryCatalogCities(countryCode, fetchCatalog), starter);
  } catch (error) {
    if (starter.cities.length) return starter;
    throw error;
  }
}

export function mergeCatalogInstitutions(
  live: readonly CatalogInstitution[],
  starter: readonly CatalogInstitution[],
): CatalogInstitution[] {
  const institutions = [...starter];
  const seen = new Set(starter.map((item) => item.id));
  const verified = new Set<string>();
  for (const record of starter) {
    const shortId = starterIds.get(record.id);
    if (shortId) seen.add("https://openalex.org/" + shortId);
    if (record.source === "official") {
      for (const program of getVerifiedPrograms(record)) verified.add(program.id);
    }
  }
  for (const item of live) {
    if (seen.has(item.id)) continue;
    if (verified.size && getVerifiedPrograms(item).some((program) => verified.has(program.id)))
      continue;
    seen.add(item.id);
    institutions.push(item);
  }
  return institutions;
}

// XK is available from our Europe snapshot, but is not an ISO provider filter.
function browserCountry(input: string) {
  return input.trim().toUpperCase() === "XK" ? "XK" : normalizeCountryCode(input);
}

async function browserCities(countryCode: string) {
  const data = await educationSnapshot(countryCode);
  if (data) return mergeCatalogCities(snapshotCities(data), getStarterCatalogCities(countryCode));
  if (countryCode === "XK") throw new Error("Local catalogue unavailable");
  return searchCatalogCitiesWithFallback(countryCode, fetchOpenAlex);
}

export async function searchGlobalCitiesClient(input: {
  countryCode: string;
  query?: string;
}): Promise<GlobalCitySearchResult> {
  const countryCode = browserCountry(input.countryCode);
  let cached = cityCache.get(countryCode);
  if (!cached || cached.until <= Date.now()) {
    const value = browserCities(countryCode);
    cached = { until: Date.now() + CITY_CACHE_MS, value };
    cityCache.set(countryCode, cached);
    void value.catch(() => {
      if (cityCache.get(countryCode)?.value === value) cityCache.delete(countryCode);
    });
  }
  return filterCountryCatalogCities(await cached.value, input.query);
}

export async function searchCatalogInstitutions(
  input: { countryCode: string; query?: string; city?: string; page?: number },
  fetchCatalog: CatalogFetcher,
) {
  const countryCode = normalizeCountryCode(input.countryCode);
  const query = (input.query ?? "").trim().slice(0, 100);
  const city = (input.city ?? "").trim().slice(0, 100);
  const page = Math.min(Math.max(input.page ?? 1, 1), 100);
  const filters = [`country_code:${countryCode.toLowerCase()}`, "type:education"];
  // JSON quotes preserve punctuation and spaces as one city value rather than
  // interpreting a user-controlled city as additional filter syntax.
  if (city) filters.push(`geo.city:${JSON.stringify(city)}`);
  const params = new URLSearchParams({
    filter: filters.join(","),
    per_page: "100",
    page: String(page),
    sort: "display_name:asc",
    select: "id,display_name,type,country_code,geo,homepage_url,image_thumbnail_url,works_count",
  });
  if (query) params.set("search", query);
  const payload = (await fetchCatalog(`institutions?${params.toString()}`)) as {
    meta?: { count?: number };
    results?: OpenAlexInstitution[];
  };
  const institutions = (payload.results || [])
    .map((item) => normalizeCatalogInstitution(item, countryCode, city))
    .filter((item): item is CatalogInstitution => item !== null);
  return { institutions, total: payload.meta?.count ?? institutions.length, page };
}

export async function searchCatalogInstitutionsWithFallback(
  input: { countryCode: string; query?: string; city?: string; page?: number },
  fetchCatalog: CatalogFetcher,
) {
  const countryCode = normalizeCountryCode(input.countryCode);
  const starter = getStarterCatalogInstitutions(countryCode, input.city, input.query);
  const page = Math.min(Math.max(input.page ?? 1, 1), 100);
  try {
    const live = await searchCatalogInstitutions(input, fetchCatalog);
    const institutions = mergeCatalogInstitutions(live.institutions, page === 1 ? starter : []);
    return {
      ...live,
      institutions,
      total: Math.max(live.total, institutions.length),
      partial: false,
    };
  } catch (error) {
    const institutions = starter.slice((page - 1) * 100, page * 100);
    if (institutions.length) return { institutions, total: starter.length, page, partial: true };
    throw error;
  }
}

export async function searchGlobalInstitutionsClient(input: {
  countryCode: string;
  query?: string;
  city?: string;
  page?: number;
}) {
  return searchCatalogInstitutionsWithFallback(input, fetchOpenAlex);
}

export type CityInstitutions = {
  institutions: CatalogInstitution[];
  total: number;
  partial: boolean;
};

/** Load a single city's complete available list. The caller can perform name
 * filtering locally, including multilingual aliases, without dropping pages. */
export async function searchAllCityInstitutions(
  input: { countryCode: string; city: string },
  fetchCatalog: CatalogFetcher = fetchOpenAlex,
): Promise<CityInstitutions> {
  const countryCode = browserCountry(input.countryCode);
  const city = input.city.trim();
  if (!city || city.length > 240 || /\p{Cc}/u.test(city)) throw new Error("Invalid city");
  const starter = getStarterCatalogInstitutions(countryCode, city);
  const known = getStarterCatalogCities(countryCode).cities.find((item) =>
    matchesCatalogCity(item, city),
  );
  const names = [...new Set([city, ...(known ? [known.name, ...(known.aliases || [])] : [])])];
  const local = fetchCatalog === fetchOpenAlex ? await educationSnapshot(countryCode) : null;
  const snapshot = local && snapshotRows(local, names);
  const live: CatalogInstitution[] = [];
  let partial = false;
  const include = (records: OpenAlexInstitution[], expectedCity: string) => {
    for (const row of records) {
      const record = normalizeCatalogInstitution(row, countryCode, expectedCity);
      if (record) live.push(record);
      else partial = true;
    }
  };
  if (snapshot) {
    partial = snapshot.partial;
    // The snapshot is indexed by canonical city and GeoNames aliases.
    include(snapshot.rows, "");
  } else {
    if (countryCode === "XK") throw new Error("Local catalogue unavailable");
    const cached = fetchCatalog === fetchOpenAlex ? cityCache.get(countryCode) : undefined;
    const catalogue =
      cached && cached.until > Date.now() ? await cached.value.catch(() => undefined) : undefined;
    const matched = catalogue?.cities.find((item) => matchesCatalogCity(item, city));
    const filters = matched?.providerNames?.length ? matched.providerNames : names;
    for (const name of filters) {
      try {
        const page = await readEducationPages(countryCode, name, fetchCatalog);
        partial ||= page.partial;
        include(page.rows, name);
      } catch (error) {
        if (!live.length && !starter.length) throw error;
        partial = true;
        break;
      }
    }
    if (matched && live.length < matched.institutionCount) partial = true;
    if (starter.length && !live.length) partial = true;
  }
  const institutions = mergeCatalogInstitutions(live, starter).sort(
    (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );
  return { institutions, total: institutions.length, partial };
}
