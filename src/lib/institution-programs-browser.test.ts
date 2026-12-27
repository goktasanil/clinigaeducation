import { beforeEach, describe, expect, it, vi } from "vitest";
import { getStarterCatalogInstitutions, type CatalogInstitution } from "./global-catalog-browser";
import { loadInstitutionPrograms } from "./institution-programs-browser";

const query = vi.hoisted(() => ({
  from: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  in: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  range: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: query }));

const institution: CatalogInstitution = {
  id: "https://openalex.org/I100",
  name: "Test University",
  countryCode: "DE",
  city: "Berlin",
  country: "Germany",
  type: "education",
  source: "openalex",
  homepageUrl: null,
  logoUrl: null,
  region: "",
  worksCount: 0,
  latitude: null,
  longitude: null,
};
function row(index: number) {
  return {
    id: String(index),
    program_name: "Course " + String(index).padStart(4, "0"),
    degree_level: "Bachelor",
    language: null,
    official_url: "https://university.example/programmes/" + index,
    institution_external_id: institution.id,
    country_code: "DE",
    verified: true,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  query.range.mockReset();
});

describe("institution-specific programme catalogue", () => {
  it("loads past 1,000, uses unique tie-breaking order and counts rows before deduplication", async () => {
    const rows = Array.from({ length: 1002 }, (_, i) => row(i));
    rows[1].program_name = rows[0].program_name;
    rows[1].institution_external_id = "I100";
    query.range.mockImplementation(async (first: number, last: number) => ({
      data: rows.slice(first, last + 1),
      count: rows.length,
      error: null,
    }));
    const programs = await loadInstitutionPrograms(institution, " de ");
    expect(query.from).toHaveBeenCalledWith("institution_programs");
    expect(query.select).toHaveBeenCalledWith(expect.stringContaining("official_url"), {
      count: "exact",
    });
    expect(query.in).toHaveBeenCalledWith("institution_external_id", [institution.id, "I100"]);
    expect(query.eq).toHaveBeenCalledWith("country_code", "DE");
    expect(query.eq).toHaveBeenCalledWith("verified", true);
    expect(query.order.mock.calls.slice(0, 2)).toEqual([
      ["program_name", { ascending: true }],
      ["id", { ascending: true }],
    ]);
    expect(query.range.mock.calls).toEqual([
      [0, 999],
      [1000, 1999],
    ]);
    expect(programs).toHaveLength(1001);
    expect(programs.at(-1)?.id).toBe("1001");
  });

  it("continues even if a gateway returns fewer rows than requested", async () => {
    query.range
      .mockResolvedValueOnce({ data: [row(0)], count: 2 })
      .mockResolvedValueOnce({ data: [row(1)], count: 2 });
    expect(await loadInstitutionPrograms({ ...institution, id: "I100" }, "DE")).toHaveLength(2);
    expect(query.range.mock.calls).toEqual([
      [0, 999],
      [1, 1000],
    ]);
  });

  it.each(["official", "openalex"] as const)(
    "merges a %s school with its precise alternate identifiers",
    async (source) => {
      const school = getStarterCatalogInstitutions("IT", "Rome", "Sapienza")[0];
      const selected =
        source === "official"
          ? school
          : { ...school, source, id: "https://openalex.org/I861853513" };
      query.range.mockResolvedValue({
        data: [{ ...row(3), country_code: "IT", institution_external_id: "I861853513" }],
        count: 1,
      });
      const programs = await loadInstitutionPrograms(selected, "IT");
      expect(query.in).toHaveBeenCalledWith("institution_external_id", [
        school.id,
        "https://openalex.org/I861853513",
        "I861853513",
      ]);
      expect(programs.map((p) => p.program_name)).toEqual([
        "Applied Computer Science and Artificial Intelligence",
        "Course 0003",
        "Data Science",
      ]);
    },
  );

  it("does not borrow programmes from a parent university based on its domain", async () => {
    const school = getStarterCatalogInstitutions("IT", "Rome", "Sapienza")[0];
    const child = {
      ...institution,
      countryCode: "IT",
      city: "Rome",
      homepageUrl: school.homepageUrl,
      name: "Faculty of Mathematics",
    };
    query.range.mockResolvedValue({ data: [], count: 0 });
    expect(await loadInstitutionPrograms(child, "IT")).toEqual([]);
    expect(query.in).toHaveBeenCalledWith("institution_external_id", [institution.id, "I100"]);
  });

  it("refuses invalid, mismatched or ambiguous school identifiers before querying", async () => {
    await expect(loadInstitutionPrograms(institution, "IT")).rejects.toThrow();
    await expect(
      loadInstitutionPrograms({ ...institution, id: "https://example.org/I100" }, "DE"),
    ).rejects.toThrow();
    await expect(
      loadInstitutionPrograms(
        { ...institution, source: "official", id: "official:uniroma1.it" },
        "DE",
      ),
    ).rejects.toThrow();
    expect(query.from).not.toHaveBeenCalled();
  });

  it.each([
    { data: [], count: 2 },
    { data: [row(0)], count: 2 },
    { data: [row(1)], count: 3 },
    { data: [row(1)], count: null },
    { data: [{ ...row(1), country_code: "AT" }], count: 2 },
    { data: [{ ...row(1), institution_external_id: "I101" }], count: 2 },
    { data: [{ ...row(1), verified: false }], count: 2 },
    { data: null, count: null, error: new Error("offline") },
  ])("rejects incomplete or inconsistent pages ($#)", async (badPage) => {
    query.range.mockResolvedValueOnce({ data: [row(0)], count: 2 }).mockResolvedValueOnce(badPage);
    await expect(loadInstitutionPrograms(institution, "DE")).rejects.toThrow();
  });

  it("surfaces a backend failure even when starter rows are available", async () => {
    query.range.mockResolvedValue({ error: new Error("offline") });
    const school = getStarterCatalogInstitutions("IT", "Rome", "Sapienza")[0];
    await expect(loadInstitutionPrograms(school, "IT")).rejects.toThrow("offline");
  });
});
