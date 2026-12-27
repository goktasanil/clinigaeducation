import type { OpenAlexInstitution } from "./global-catalog-browser";

export type CatalogFetcher = (path: string) => Promise<unknown>;

const PAGE_SIZE = 200;
const PUBLIC_LIST_LIMIT = 10_000;

type ListPage = {
  meta?: { count?: number; per_page?: number };
  results?: OpenAlexInstitution[];
};

/**
 * Grouped cursor continuation needs a private key. Public entity pages are
 * independently available to static sites up to the documented depth.
 * https://help.openalex.org/api/paging/
 *
 * Walk in a stable, unique ID order. Do not assume a short response is EOF:
 * the server may impose a smaller page size, and counts can change mid-query.
 */
export async function readEducationPages(
  countryCode: string,
  city: string | undefined,
  fetchCatalog: CatalogFetcher,
) {
  const filters = [`country_code:${countryCode.toLowerCase()}`, "type:education"];
  if (city) filters.push(`geo.city:${JSON.stringify(city)}`);
  const params = new URLSearchParams({
    filter: filters.join(","),
    select: city
      ? "id,display_name,type,country_code,geo,homepage_url,image_thumbnail_url,works_count"
      : "id,type,country_code,geo",
    sort: "id:asc",
    per_page: String(PAGE_SIZE),
  });
  const unique = new Map<string, OpenAlexInstitution>();
  let expected: number | undefined;
  let size = PAGE_SIZE;
  let partial = false;
  for (let page = 1; page * size <= PUBLIC_LIST_LIMIT; page++) {
    params.set("page", String(page));
    try {
      const result = (await fetchCatalog(`institutions?${params.toString()}`)) as ListPage;
      const count = result.meta?.count;
      if (
        !Array.isArray(result.results) ||
        typeof count !== "number" ||
        !Number.isSafeInteger(count) ||
        count < 0
      ) {
        throw new Error("Invalid education catalogue response");
      }
      if (expected !== undefined && count !== expected) partial = true;
      expected = Math.max(expected ?? 0, count);
      const reportedSize = result.meta?.per_page;
      if (reportedSize !== undefined) {
        if (!Number.isInteger(reportedSize) || reportedSize < 1 || reportedSize > PAGE_SIZE) {
          throw new Error("Invalid education catalogue page size");
        }
        if (page > 1 && reportedSize !== size) throw new Error("Catalogue page size changed");
        size = reportedSize;
        params.set("per_page", String(size));
      }
      const before = unique.size;
      for (const item of result.results) {
        if (
          !item?.id ||
          !/^https:\/\/openalex\.org\/I\d+$/.test(item.id) ||
          item.type !== "education" ||
          (item.geo?.country_code || item.country_code || "").toUpperCase() !== countryCode
        ) {
          partial = true;
          continue;
        }
        unique.set(item.id, item);
      }
      if (unique.size === expected) break;
      if (unique.size === before || !result.results.length || page * size >= expected) {
        partial = true;
        break;
      }
    } catch (error) {
      if (!unique.size) throw error;
      partial = true;
      break;
    }
  }
  return { rows: [...unique.values()], partial: partial || unique.size !== expected };
}
