import { readFile } from "node:fs/promises";
import { describe, it, expect } from "vitest";
import destinations from "@/data/europe-blog/generated/catalog.json";
import { snapshotCities, snapshotRows } from "./education-snapshot";
import { mergeCatalogCities, getStarterCatalogCities } from "./global-catalog-browser";

type Snapshot = Parameters<typeof snapshotCities>[0];
describe("European dropdown directory", () => {
  it.each(destinations)(
    "keeps every place and institution reachable for $code",
    async ({ code }) => {
      const directory: Snapshot = JSON.parse(
        await readFile("public/catalog/europe/" + code + ".json", "utf8"),
      );
      expect(directory.countryCode).toBe(code);
      const cities = snapshotCities(directory);
      const visible = mergeCatalogCities(cities, getStarterCatalogCities(code)).cities;
      const names = new Set(visible.flatMap((c) => [c.name, ...(c.aliases || [])]));
      const ids = new Set<string>();
      const locations = new Set<string>();
      for (const location of cities.cities) {
        if (!names.has(location.name))
          throw new Error("Unreachable city " + code + " " + location.name);
        if (locations.has(location.name))
          throw new Error("Duplicate location " + code + " " + location.name);
        locations.add(location.name);
      }
      for (const town of directory.cities) {
        const found = snapshotRows(directory, [town.name])?.rows;
        if (!found || found.length !== town.institutions.length)
          throw new Error("Missing school " + town.name);
        for (const [id] of town.institutions) {
          if (ids.has(id)) throw new Error("Duplicate institution " + id);
          ids.add(id);
        }
      }
      expect(locations.size).toBeGreaterThan(0);
      expect(ids.size).toBe(
        directory.cities.reduce((sum, place) => sum + place.institutions.length, 0),
      );
    },
  );
});
