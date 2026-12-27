import { useQuery } from "@tanstack/react-query";
import index from "@/data/academic-index.json";
import { starterIds } from "./starter-institution-ids";
import type { CatalogProgram } from "./global-catalog-browser";

const directory: Record<string, (string | number)[]> = index;
const base = import.meta.env.BASE_URL + "catalog/programmes/";
export const programmeCredits = base + "SOURCES.txt";

export function lookupProgrammeFile(key: string, country: string) {
  const id = starterIds.get(key) || key.replace(/^https:\/\/openalex.org\//, "");
  if (!/^I\d+$/.test(id)) return;
  const entry = directory[id];
  if (!entry || entry[0] !== country) return;
  const file = String(entry[1]);
  const size = Number(entry[2]);
  if (!/^p[0-9a-f]{12}$/.test(file) || !Number.isSafeInteger(size) || size < 1) return;
  return { id, file, size, country };
}

type Entry = NonNullable<ReturnType<typeof lookupProgrammeFile>>;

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
    const approved =
      source === "university"
        ? Boolean(officialDomain) && year === ""
        : report
          ? /^\d+$/.test(link) && /^\d{4}$/.test(year)
          : source === "HESA"
            ? entry.country === "GB" && year === "2025"
            : source === "UniBo"
              ? entry.id === "I9360294" && year === "2025/26"
              : source === "UniPa" && entry.id === "I900890020" && year === "2025/26";
    if (!approved || !name.trim() || name.length > 180 || /[\uFFFD?<>]/.test(name))
      throw Error("Invalid programme record");
    const url = new URL(report ? "https://data.deqar.eu/report/" + link : link);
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
      directorySource: source === "university" ? officialDomain : source + " " + year,
    };
  });
}

// These records resolve independently of the live service, including when
// an anonymous connection cannot read institution_programs.
export function useProgrammeDirectory(key: string, country: string) {
  const entry = lookupProgrammeFile(key, country);
  return useQuery({
    queryKey: ["programme-directory", country, entry?.file, entry?.id],
    enabled: !!entry,
    queryFn: async ({ signal }) => {
      if (!entry) return [];
      const response = await fetch(base + entry.file + ".json", {
        signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
      });
      if (!response.ok) throw Error("Programme directory unavailable");
      return parseProgrammeFile(await response.json(), entry);
    },
    staleTime: Infinity,
    retry: 1,
    refetchOnWindowFocus: false,
  });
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
