// Run from repository root after npm ci. This is an explicit editorial refresh,
// never a build step. It uses public data and needs no API token.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { unzipSync } from "fflate";

const guides = JSON.parse(await readFile("src/data/europe-blog/generated/catalog.json", "utf8"));
const countries = [...new Set(guides.map(({ code }) => code))].sort();
if (!countries.length || countries.some((code) => !/^[A-Z]{2}$/.test(code)))
  throw Error("Invalid guide country code");
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const directory = "public/catalog/europe";
const output = new Map(
  countries.map((countryCode) => [
    countryCode,
    {
      countryCode,
      country: regionNames.of(countryCode),
      partial: true,
      cities: [],
      additional: [],
    },
  ]),
);

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const result = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (result?.ok) return result;
    if ((result && result.status < 500) || attempt === 3)
      throw Error("Catalogue unavailable: " + (result?.status || "network"));
    await wait(1000 * (attempt + 1));
  }
}

const cities = new Map();
const seen = new Set();
const validPlace = (text) =>
  typeof text === "string" && text.length && text.length <= 100 && !/[<>\u0000-\u001f]/.test(text);
const key = (country, id) => country + "-" + id;
const coordinates = (n, bound) =>
  Number.isFinite(n) && Math.abs(n) <= bound ? +n.toFixed(4) : null;
function homepage(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes(".") || /^[0-9.]+$/.test(parsed.hostname)) return null;
    return ["https:", "http:"].includes(parsed.protocol) && !parsed.username && !parsed.password
      ? parsed.origin + parsed.pathname
      : null;
  } catch {
    return null;
  }
}

let total = 0,
  skipped = 0;
const params = new URLSearchParams({
  filter: "country_code:" + countries.join("|") + ",type:education",
  select: "id,display_name,display_name_alternatives,homepage_url,geo,country_code,type",
  sort: "id:asc",
  per_page: "100",
});
for (let page = 1; page === 1 || seen.size < total; page++) {
  params.set("page", String(page));
  const response = await download("https://api.openalex.org/institutions?" + params);
  const { meta, results } = await response.json();
  if (page === 1) total = meta.count;
  if (
    !Number.isSafeInteger(total) ||
    total < 1000 ||
    total > 10000 ||
    total !== meta.count ||
    !results?.length
  )
    throw Error("Invalid or inconsistent OpenAlex result count");
  for (const row of results) {
    if (seen.has(row.id) || !/^https:\/\/openalex\.org\/I\d+$/.test(row.id))
      throw Error("Invalid or repeated OpenAlex record");
    seen.add(row.id);
    const { geo, display_name: name, country_code: code } = row;
    if (
      row.type !== "education" ||
      !output.has(code) ||
      geo?.country_code !== code ||
      !validPlace(geo?.city) ||
      !name?.trim()
    ) {
      skipped++;
      continue;
    }
    const id = Number(geo.geonames_city_id) || null;
    const k = key(code, id || geo.city);
    if (!cities.has(k)) {
      const city = {
        name: geo.city,
        aliases: [],
        geonameId: id,
        latitude: coordinates(geo.latitude, 90),
        longitude: coordinates(geo.longitude, 180),
        region: geo.region || "",
        institutions: [],
      };
      cities.set(k, city);
      output.get(code).cities.push(city);
    }
    const aliases = [...new Set(row.display_name_alternatives || [])]
      .filter((a) => validPlace(a) && a !== name)
      .slice(0, 2);
    cities
      .get(k)
      .institutions.push([row.id.split("/").at(-1), name, homepage(row.homepage_url), aliases]);
  }
  if (page % 10 === 0) console.log("OpenAlex", seen.size, total);
  await wait(130);
}
if (seen.size !== total) throw Error("Incomplete OpenAlex source");

const geoResponse = await download("https://download.geonames.org/export/dump/cities5000.zip");
const zip = new Uint8Array(await geoResponse.arrayBuffer());
const raw = unzipSync(zip, { filter: (file) => file.name === "cities5000.txt" })["cities5000.txt"];
let extra = 0,
  matched = 0;
for (const line of new TextDecoder().decode(raw).split("\n")) {
  const fields = line.split("\t");
  const [rawId, name, ascii, alternates, lat, lng, , , country] = fields;
  if (!output.has(country) || !validPlace(name)) continue;
  const id = Number(rawId);
  const city = cities.get(key(country, id));
  if (city) {
    matched++;
    city.aliases = [...new Set([name, ascii, ...alternates.split(",")])].filter(
      (a) => validPlace(a) && a !== city.name && a.length > 2 && a.length <= 45 && !/\d/.test(a),
    );
  } else {
    output.get(country).additional.push([name, id, coordinates(+lat, 90), coordinates(+lng, 180)]);
    extra++;
  }
}
if (matched < 100 || extra < 5000) throw Error("GeoNames join incomplete");

// Geography selection is by name. Consolidate adjacent city/district records
// in a single region and qualify homonyms elsewhere to prevent an incorrect pin.
function compact(data) {
  const unique = new Map();
  for (const city of data.cities) {
    const key = JSON.stringify([city.name, city.region]);
    const prev = unique.get(key);
    if (!prev) {
      unique.set(key, city);
      continue;
    }
    const target = prev.aliases.length >= city.aliases.length ? prev : city;
    unique.set(key, {
      ...target,
      aliases: [...new Set([...prev.aliases, ...city.aliases])],
      institutions: [...prev.institutions, ...city.institutions],
    });
  }
  data.cities = [...unique.values()];
  const counts = new Map();
  for (const city of data.cities) counts.set(city.name, (counts.get(city.name) || 0) + 1);
  for (const city of data.cities) {
    if (counts.get(city.name) > 1) city.name += ", " + city.region;
    // Keep useful local spellings and aliases in the writing systems of
    // the portal locales. Do not replace source names with transliterations.
    const seen = new Set([city.name.toLowerCase()]);
    city.aliases = city.aliases.filter((alias) => {
      const key = alias.toLowerCase();
      if (
        seen.has(key) ||
        !/^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Arabic}\p{Script=Han}\p{M} .’'-]+$/u.test(
          alias,
        )
      )
        return false;
      seen.add(key);
      return true;
    });
  }
  for (const [name] of data.additional) counts.set(name, (counts.get(name) || 0) + 1);
  for (const place of data.additional)
    if (counts.get(place[0]) > 1) place[0] += " (" + place[2] + ", " + place[3] + ")";
}

const byName = (left, right) => left[0].localeCompare(right[0], "en");
let bytes = 0;
await mkdir(directory, { recursive: true });
for (const [country, data] of output) {
  compact(data);
  data.cities.sort((a, b) => a.name.localeCompare(b.name, "en"));
  for (const city of data.cities) city.institutions.sort((a, b) => a[1].localeCompare(b[1], "en"));
  data.additional.sort(byName);
  const json = JSON.stringify(data) + "\n";
  bytes += Buffer.byteLength(json);
  await writeFile(directory + "/" + country + ".json", json);
}
console.log({
  countries: output.size,
  total,
  skipped,
  institutionLocations: cities.size,
  matched,
  extra,
  bytes,
});
