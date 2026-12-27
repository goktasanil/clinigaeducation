import { readFile } from "node:fs/promises";
import europe from "@/data/europe-blog/generated/catalog.json";
import { starterIds } from "./starter-institution-ids";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  loadCountryCatalogCities,
  searchAllCityInstitutions,
  searchGlobalCitiesClient,
  type OpenAlexInstitution,
} from "./global-catalog-browser";

const school = (number: number, city = "Ottawa", country_code = "CA"): OpenAlexInstitution => ({
  id: "https://openalex.org/I" + (number + 1),
  display_name: "Institution " + number,
  type: "education",
  country_code,
  geo: { city, country_code },
});

afterEach(() => vi.unstubAllGlobals());

describe("complete education dropdowns", () => {
  it("recovers cities beyond the 200-group public limit via ordered entity pages", async () => {
    const all = Array.from({ length: 208 }, (_, i) => school(i, "City " + i));
    const fetcher = vi.fn(async (path: string) => {
      const query = new URL(path, "https://example.invalid/").searchParams;
      if (query.has("group_by"))
        return {
          meta: { count: all.length, next_cursor: "protected-cursor" },
          group_by: all.slice(0, 200).map((row) => ({ key: row.geo?.city, count: 1 })),
        };
      expect(query.has("cursor")).toBe(false);
      const page = Number(query.get("page"));
      return {
        meta: { count: all.length, per_page: 200 },
        results: all.slice((page - 1) * 200, page * 200),
      };
    });
    const result = await loadCountryCatalogCities("CA", fetcher);
    expect(result.cities).toHaveLength(208);
    expect(result.partial).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it("loads every page despite smaller provider response sizes", async () => {
    const all = Array.from({ length: 247 }, (_, i) => school(i));
    const fetcher = vi.fn(async (path: string) => {
      const query = new URL(path, "https://example.invalid/").searchParams;
      expect(query.get("filter")).toBe('country_code:ca,type:education,geo.city:"Ottawa"');
      const page = Number(query.get("page"));
      return {
        meta: { count: all.length, per_page: 100 },
        results: all.slice((page - 1) * 100, page * 100),
      };
    });
    const result = await searchAllCityInstitutions({ countryCode: "CA", city: "Ottawa" }, fetcher);
    expect(result.total).toBe(247);
    expect(result.partial).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it("keeps only in-scope unique records and flags incomplete or inconsistent responses", async () => {
    const result = await searchAllCityInstitutions(
      { countryCode: "CA", city: "Ottawa" },
      async () => ({
        meta: { count: 4 },
        results: [school(1), school(1), school(3, "Somewhere"), school(4, "Ottawa", "DE")],
      }),
    );
    expect(result.total).toBe(1);
    expect(result.partial).toBe(true);
  });
  it("retains pages already fetched on a subsequent provider failure", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({ meta: { count: 3, per_page: 2 }, results: [school(1), school(2)] })
      .mockRejectedValueOnce(new Error("rate limited"));
    const result = await searchAllCityInstitutions({ countryCode: "CA", city: "Ottawa" }, fetcher);
    expect(result.total).toBe(2);
    expect(result.partial).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("retains verified aliases during provider downtime", async () => {
    const result = await searchAllCityInstitutions(
      { countryCode: "IT", city: "Roma" },
      async () => {
        throw new Error("offline");
      },
    );
    expect(result.institutions[0]?.id).toBe("official:uniroma1.it");
    expect(result.partial).toBe(true);
  });
  it("reads all selected European cities locally, with no remote dependency or invented university", async () => {
    const served: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      if (!/^\/catalog\/europe\/[A-Z]{2}\.json$/.test(url))
        throw new Error("Unexpected remote request");
      served.push(url);
      const text = await readFile("public" + url, "utf8");
      return new Response(text, { headers: { "Content-Type": "application/json" } });
    });
    const gb = await searchGlobalCitiesClient({ countryCode: "GB" });
    const london = gb.cities.find((c) => c.name === "London");
    expect(london?.institutionCount).toBeGreaterThan(100);
    const result = await searchAllCityInstitutions({ countryCode: "GB", city: "Londra" });
    expect(result.total).toBeGreaterThanOrEqual(london!.institutionCount);
    expect(result.institutions.every((item) => item.countryCode === "GB")).toBe(true);
    expect(new Set(result.institutions.map((x) => x.id)).size).toBe(result.total);
    const xk = await searchGlobalCitiesClient({ countryCode: "XK" });
    const city = xk.cities.find((row) => row.institutionCount > 0)!;
    expect(
      (await searchAllCityInstitutions({ countryCode: "XK", city: city.name })).total,
    ).toBeGreaterThan(0);
    const va = await searchGlobalCitiesClient({ countryCode: "VA" });
    expect(va.cities[0].institutionCount).toBe(0);
    expect(
      (await searchAllCityInstitutions({ countryCode: "VA", city: va.cities[0].name })).total,
    ).toBe(0);
    expect(served).toHaveLength(3);
    const italy = await searchGlobalCitiesClient({ countryCode: "IT" });
    expect(italy.cities.filter((city) => ["Milan", "Milano"].includes(city.name))).toHaveLength(1);
    const milan = await searchAllCityInstitutions({ countryCode: "IT", city: "Milano" });
    expect(milan.institutions.some((record) => record.id === "official:polimi.it")).toBe(true);
    expect(
      milan.institutions.some((record) => record.id === "https://openalex.org/I93860229"),
    ).toBe(false);
    for (const { code: countryCode } of europe) {
      const data = JSON.parse(
        await readFile("public/catalog/europe/" + countryCode + ".json", "utf8"),
      ) as {
        cities: { institutions: [string, ...unknown[]][] }[];
        additional: unknown[];
      };
      const { cities } = await searchGlobalCitiesClient({ countryCode });
      expect(cities.length, countryCode).toBe(data.cities.length + data.additional.length);
      expect(new Set(cities.map((city) => city.name)).size, countryCode).toBe(cities.length);
      const ids = new Set<string>();
      for (const city of cities.filter((city) => city.institutionCount > 0)) {
        const { institutions } = await searchAllCityInstitutions({ countryCode, city: city.name });
        for (const item of institutions)
          ids.add(starterIds.get(item.id) ?? item.id.split("/").pop()!);
      }
      const expected = data.cities.flatMap((city) => city.institutions.map(([id]) => id));
      expect(
        expected.filter((id) => !ids.has(id)),
        countryCode,
      ).toEqual([]);
    }
  }, 15000);
});
