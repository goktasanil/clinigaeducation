import { useQuery } from "@tanstack/react-query";
import { starterIds } from "./starter-institution-ids";
import type { CatalogProgram } from "./global-catalog-browser";

type ProgrammeIndex = Record<string, (string | number)[]>;
export function useProgrammeIndex(enabled: boolean) {
  return useQuery({
    queryKey: ["programme-index"],
    enabled,
    queryFn: async (): Promise<ProgrammeIndex> =>
      (await import("@/data/academic-index.json")).default,
    staleTime: Infinity,
    retry: 1,
  });
}
const base = import.meta.env.BASE_URL + "catalog/programmes/";
export const programmeCredits = base + "SOURCES.txt";

export function lookupProgrammeFile(key: string, country: string, directory?: ProgrammeIndex) {
  const id = starterIds.get(key) || key.replace(/^https:\/\/openalex.org\//, "");
  if (!/^I\d+$/.test(id)) return;
  const entry = directory?.[id];
  if (!entry || entry[0] !== country) return;
  if (entry.length < 3 || entry.length % 2 !== 1) return;
  const parts: { file: string; size: number }[] = [];
  for (let i = 1; i < entry.length; i += 2) {
    const file = String(entry[i]);
    const size = Number(entry[i + 1]);
    if (
      !/^p[0-9a-f]{12}$/.test(file) ||
      !Number.isSafeInteger(size) ||
      size < 1 ||
      parts.some((part) => part.file === file)
    )
      return;
    parts.push({ file, size });
  }
  return { id, country, parts };
}

type Entry = { id: string; country: string; file: string; size: number };
const dutchSites: Record<string, string> = {
  I2800143506: "www.hotelschool.nl",
  I21019838: "hz.nl",
  I193662353: "www.uu.nl",
  I913481162: "www.wur.nl",
  I34352273: "www.maastrichtuniversity.nl",
  I887064364: "www.uva.nl",
  I865915315: "vu.nl",
  I4210112594: "www.viaa.nl",
  I930713850: "www.dehaagsehogeschool.nl",
  I55106644: "www.hva.nl",
  I2800435062: "www.hvhl.nl",
};

// Catalogues maintained by the universities themselves. A source page may not
// state an intake year. Do not replace it with the year the page was read.
const catalogueSites: Record<string, string> = {
  I4210096752: "uda.ad",
  I4405263410: "universitatcarlemany.com",
  I103146751: "setur.fo",
  I14500998: "monaco.edu",
  I4210125549: "unirsm.sm",
  I5936373: "ucg.ac.me",
  I26840924: "unimediteran.net",
};

export function parseProgrammeFile(data: Record<string, unknown>, entry: Entry): CatalogProgram[] {
  const rows = data?.[entry.id];
  if (!Array.isArray(rows) || rows.length !== entry.size)
    throw Error("Incomplete programme directory");
  return rows.map((row, position) => {
    if (!Array.isArray(row) || row.length !== 7 || !row.every((v) => typeof v === "string"))
      throw Error("Invalid programme fields");
    const [name, level, language, source, link, year] = row as string[];
    const report = source === "DEQAR" || source === "DEQAR*";
    const officialDomain = catalogueSites[entry.id];
    const url = new URL(report ? "https://data.deqar.eu/report/" + link : link);
    const approved =
      (source === "UniGe" &&
        entry.id === "I83816512" &&
        entry.country === "IT" &&
        year === "2026/27" &&
        url.hostname === "corsi.unige.it" &&
        /^\/corsi\/\d+$/.test(url.pathname)) ||
      (source === "PoliMi" &&
        entry.id === "I93860229" &&
        entry.country === "IT" &&
        year === "2025/26" &&
        url.hostname === "www.polimi.it" &&
        url.pathname.startsWith("/formazione/")) ||
      (source === "DUO" &&
        entry.country === "NL" &&
        year === "" &&
        ((url.hostname === "onderwijsdata.duo.nl" &&
          url.pathname === "/api/3/action/datastore_search" &&
          url.searchParams.get("resource_id") === "28a4d89b-c223-4dbc-8deb-9d02a533f215" &&
          !!url.searchParams.get("filters")) ||
          url.hostname === dutchSites[entry.id])) ||
      (source === "Parcoursup" &&
        entry.country === "FR" &&
        year === "2027" &&
        url.hostname === "dossierappel.parcoursup.fr" &&
        url.pathname === "/Candidats/public/fiches/afficherFicheFormation" &&
        /^\d+$/.test(url.searchParams.get("g_ta_cod") ?? "")) ||
      (source === "Mon Master" &&
        entry.country === "FR" &&
        year === "2026" &&
        url.hostname === "data.enseignementsup-recherche.gouv.fr" &&
        url.pathname === "/explore/assets/fr-esr-mon_master/view/" &&
        url.searchParams.getAll("refine").some((v) => /^ifc:[A-Z0-9]{12}$/.test(v))) ||
      (source === "university"
        ? Boolean(officialDomain) && year === ""
        : report
          ? /^\d+$/.test(link) && /^\d{4}$/.test(year)
          : source === "HESA"
            ? entry.country === "GB" && year === "2025"
            : source === "UniBo"
              ? entry.id === "I9360294" && year === "2025/26"
              : source === "UniPa" && entry.id === "I900890020" && year === "2025/26");
    if (!approved || !name.trim() || name.length > 180 || /[\uFFFD?<>]/.test(name))
      throw Error("Invalid programme record");
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      (source === "university" &&
        url.hostname !== officialDomain &&
        !url.hostname.endsWith("." + officialDomain)) ||
      (source === "HESA" && !url.hostname.endsWith(".ac.uk")) ||
      (source === "UniBo" && url.hostname !== "www.unibo.it") ||
      (source === "UniPa" && url.hostname !== "dati.unipa.it")
    )
      throw Error("Invalid programme source");
    return {
      id: "directory:" + entry.id + ":" + entry.file + ":" + position,
      program_name: name,
      degree_level: level || null,
      language: language || null,
      official_url: url.href,
      directorySource:
        source === "university"
          ? officialDomain
          : source === "DUO"
            ? url.hostname === "onderwijsdata.duo.nl"
              ? "DUO · JSON"
              : "DUO · " + url.hostname
            : (source + " " + year).trim(),
    };
  });
}

// These records resolve independently of the live service, including when
// an anonymous connection cannot read institution_programs.
export function useProgrammeDirectory(key: string, country: string) {
  const index = useProgrammeIndex(!!key);
  const entry = lookupProgrammeFile(key, country, index.data);
  const query = useQuery({
    queryKey: ["programme-directory", country, entry?.id, entry?.parts],
    enabled: !!entry,
    queryFn: async ({ signal }) => {
      if (!entry) return [];
      const timeout = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
      const result = await Promise.all(
        entry.parts.map(async (part) => {
          const response = await fetch(base + part.file + ".json", { signal: timeout });
          if (!response.ok) throw Error("Programme directory unavailable");
          return parseProgrammeFile(await response.json(), { id: entry.id, country, ...part });
        }),
      );
      return result.flat();
    },
    staleTime: Infinity,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  return {
    data: query.data,
    isFetching: !!key && (index.isFetching || query.isFetching),
    isError: !!key && (index.isError || query.isError),
    refetch: index.isError ? index.refetch : query.refetch,
  };
}

const notices: Record<string, string> = {
  tr: "Liste kısmi. Yıl, kaynak kaydına aittir. Güncel başvuru dönemini ve kampüsü üniversiteden doğrulayın. DEQAR* koşullu değerlendirmeyi gösterir.",
  en: "Partial list. The year refers to the source record. Check current intake and campus with the university. DEQAR* indicates a conditional assessment.",
  de: "Teilliste. Das Jahr bezieht sich auf die Quelle. Studienbeginn und Standort bitte bei der Hochschule prüfen. DEQAR* kennzeichnet eine Bewertung mit Auflagen.",
  fr: "Liste partielle. L’année correspond à la source. Vérifiez la rentrée et le campus auprès de l’établissement. DEQAR* signale une évaluation sous conditions.",
  es: "Lista parcial. El año corresponde a la fuente. Confirma la convocatoria y el campus con la universidad. DEQAR* indica una evaluación condicionada.",
  it: "Elenco parziale. L’anno si riferisce alla fonte. Verifica iscrizioni e sede con l’ateneo. DEQAR* indica una valutazione con condizioni.",
  pt: "Lista parcial. O ano refere-se ao registo de origem. Confirme as inscrições e o campus com a instituição. DEQAR* indica uma avaliação condicional.",
  ru: "Список неполный. Указан год записи в источнике. Уточните сроки приёма и место обучения в вузе. DEQAR* означает оценку с условиями.",
  zh: "列表仅覆盖部分课程。年份指来源记录的年份。请向学校确认最新招生信息及授课校区。DEQAR* 表示附条件的评估。",
  ar: "القائمة جزئية. تشير السنة إلى سجل المصدر. تحقّق من موعد القبول وموقع الدراسة مع الجامعة. تشير DEQAR* إلى تقييم مشروط.",
};
export const programmeNotice = (locale: string) => notices[locale.split("-")[0]] || notices.en;
