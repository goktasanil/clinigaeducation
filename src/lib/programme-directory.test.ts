import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import index from "@/data/academic-index.json";
import { lookupProgrammeFile as lookup, parseProgrammeFile } from "./programme-directory";
import { mergeVerifiedCatalogPrograms } from "./global-catalog-browser";

const lookupProgrammeFile = (key: string, country: string) => {
  const found = lookup(key, country, index);
  return found && { ...found, ...found.parts[0] };
};

describe("European programme directory", () => {
  it("matches every entry to an existing institution and reads every offered selection", () => {
    const ids = new Map<string, string>();
    const countries = new Set(Object.values(index).map((row) => row[0]));
    const files = new Map<string, Record<string, unknown>>();
    for (const code of countries) {
      const country = JSON.parse(readFileSync("public/catalog/europe/" + code + ".json", "utf8"));
      for (const city of country.cities)
        for (const [id] of city.institutions) ids.set(id, country.countryCode);
    }
    let count = 0;
    for (const id of Object.keys(index)) {
      const entry = lookupProgrammeFile("https://openalex.org/" + id, ids.get(id) || "");
      if (!entry) throw Error("Missing institution " + id);
      const rows = entry.parts.flatMap((part) => {
        if (!files.has(part.file)) {
          const raw = readFileSync(
            "public/catalog/programmes/" + part.file + ".json",
            "utf8",
          ).replace(/\r\n/g, "\n");
          expect("p" + createHash("sha256").update(raw).digest("hex").slice(0, 12)).toBe(part.file);
          files.set(part.file, JSON.parse(raw));
        }
        return parseProgrammeFile(files.get(part.file)!, { ...entry, ...part });
      });
      expect(mergeVerifiedCatalogPrograms(rows)).toHaveLength(rows.length);
      count += rows.length;
    }
    expect(count).toBeGreaterThan(44000);
    expect(countries.size).toBeGreaterThanOrEqual(51);
    expect([...new Set([...files.values()].flatMap((f) => Object.keys(f)))].sort()).toEqual(
      Object.keys(index).sort(),
    );
  });
  it("guards the index and national registries against invalid references", () => {
    const id = "I100532134";
    expect(lookup(id, "FR")).toBeUndefined();
    expect(lookup(id, "FR", { [id]: ["FR", "paaaaaaaaaaaa", 12, "../file", 2] })).toBeUndefined();
    const entry = lookupProgrammeFile(id, "FR")!;
    const row = [
      "Chimie",
      "BUT",
      "",
      "Parcoursup",
      "https://dossierappel.parcoursup.fr/Candidats/public/fiches/afficherFicheFormation?g_ta_cod=8272",
      "2027",
      "",
    ];
    const parse = (country: string) =>
      parseProgrammeFile({ [id]: [row] }, { ...entry, country, size: 1 });
    expect(parse("FR")[0].directorySource).toBe("Parcoursup 2027");
    expect(() => parse("NL")).toThrow();
    row[4] = row[4].replace(".fr/", ".fr.example.org/");
    expect(() => parse("FR")).toThrow();
  });
  it("only links university-supplied records to that institution's own website", () => {
    const entry = lookupProgrammeFile("I103146751", "FO")!;
    expect(entry.size).toBeGreaterThanOrEqual(25);
    const parse = (host: string) =>
      parseProgrammeFile(
        {
          I103146751: [
            [
              "Søga",
              "Master",
              "",
              "university",
              "https://" + host + "/fo/utbugving/master/soega",
              "",
              "",
            ],
          ],
        },
        { ...entry, size: 1 },
      );
    expect(parse("www.setur.fo")[0].directorySource).toBe("setur.fo");
    expect(() => parse("setur.fo.example.org")).toThrow();
    expect(() => parse("www.monaco.edu")).toThrow();
  });
  it("does not cross country or institution boundaries, including official shortcuts", () => {
    expect(lookupProgrammeFile("official:tu.berlin", "IT")).toBeUndefined();
    expect(lookupProgrammeFile("official:tu.berlin", "DE")?.id).toBe("I4577782");
    expect(lookupProgrammeFile("official:ucl.ac.uk", "GB")?.size).toBeGreaterThan(100);
    expect(lookupProgrammeFile("official:unibo.it", "IT")?.size).toBeGreaterThan(100);
    expect(lookupProgrammeFile("I4405252419", "PT")).toBeUndefined();
    expect(lookupProgrammeFile("I4405253627", "PT")).toBeUndefined();
    const entry = lookupProgrammeFile("I4577782", "DE")!;
    expect(() => parseProgrammeFile({ I4577782: [] }, entry)).toThrow();
    expect(() =>
      parseProgrammeFile(
        { I4577782: [["Course", "", "", "DEQAR", "bad link", "2025", ""]] },
        entry,
      ),
    ).toThrow();
  });
});
