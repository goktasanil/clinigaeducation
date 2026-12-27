import { getVerifiedPrograms } from "@/data/verified-education-catalog";
import { supabase } from "@/integrations/supabase/client";
import {
  mergeVerifiedCatalogPrograms,
  type CatalogInstitution,
  type CatalogProgram,
} from "./global-catalog-browser";

import { starterIds } from "./starter-institution-ids";

const pageSize = 1000;
type ProgramRow = CatalogProgram & {
  institution_external_id: string;
  country_code: string;
  verified: boolean;
};

// The generated client types predate the institution_programs migration.
type ProgramQuery = {
  select(columns: string, options: { count: "exact" }): ProgramQuery;
  in(column: string, values: string[]): ProgramQuery;
  eq(column: string, value: string | boolean): ProgramQuery;
  order(column: string, options: { ascending: boolean }): ProgramQuery;
  range(
    first: number,
    last: number,
  ): PromiseLike<{
    data: ProgramRow[] | null;
    count: number | null;
    error: unknown;
  }>;
};

// Saved selections can identify a school before its city directory has loaded.
type InstitutionIdentity = Pick<CatalogInstitution, "source" | "id" | "city" | "countryCode">;

function resolveInstitution(institution: InstitutionIdentity, country: string) {
  if (!/^[A-Z]{2}$/.test(country) || institution.countryCode.trim().toUpperCase() !== country)
    throw new Error("Institution country mismatch");

  const official = institution.source === "official";
  const shortId = official
    ? starterIds.get(institution.id)
    : /^(?:https:\/\/openalex\.org\/)?(I\d+)$/.exec(institution.id)?.[1];
  if (!official && !shortId) throw new Error("Invalid OpenAlex institution ID");

  const starterId = official
    ? institution.id
    : [...starterIds].find(([, id]) => id === shortId)?.[0];
  const starter = starterId
    ? getVerifiedPrograms({ id: starterId, countryCode: country, city: institution.city })
    : [];
  if ((official || starterId) && !starter.length) throw new Error("Invalid starter institution");

  const ids = starterId ? [starterId] : [];
  if (shortId) ids.push("https://openalex.org/" + shortId, shortId);
  return { ids, starter };
}

export async function loadInstitutionPrograms(
  institution: InstitutionIdentity,
  countryCode: string,
): Promise<CatalogProgram[]> {
  const country = countryCode.trim().toUpperCase();
  const { ids, starter } = resolveInstitution(institution, country);
  const db = supabase as unknown as { from(table: "institution_programs"): ProgramQuery };
  const rows = new Map<string, CatalogProgram>();
  let total: number | undefined;

  // Count raw rows, including duplicate offerings across official / OpenAlex
  // keys. Gateways may cap responses below the requested inclusive range.
  do {
    const offset = rows.size;
    const { data, count, error } = await db
      .from("institution_programs")
      .select(
        "id, institution_external_id, country_code, verified, program_name, degree_level, language, official_url, source_checked_at",
        { count: "exact" },
      )
      .in("institution_external_id", ids)
      .eq("verified", true)
      .eq("country_code", country)
      .order("program_name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;
    if (
      !data ||
      count === null ||
      !Number.isSafeInteger(count) ||
      (total !== undefined && count !== total) ||
      offset + data.length > count ||
      (!data.length && offset < count)
    )
      throw new Error("Incomplete institution programme catalogue");
    total = count;
    for (const row of data) {
      if (
        !row.id ||
        rows.has(row.id) ||
        row.verified !== true ||
        row.country_code !== country ||
        !ids.includes(row.institution_external_id)
      )
        throw new Error("Inconsistent institution programme page");
      rows.set(row.id, row);
    }
  } while (rows.size < total);

  return mergeVerifiedCatalogPrograms(starter, [...rows.values()]).sort(
    (a, b) => a.program_name.localeCompare(b.program_name) || a.id.localeCompare(b.id),
  );
}
