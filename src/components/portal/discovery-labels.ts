import type { LanguageCode } from "@/i18n";

const labels = {
  tr: ["Avrupa", "Diğer ülkeler ve bölgeler", "Kosova"],
  en: ["Europe", "Other countries and territories", "Kosovo"],
  de: ["Europa", "Andere Länder und Gebiete", "Kosovo"],
  fr: ["Europe", "Autres pays et territoires", "Kosovo"],
  es: ["Europa", "Otros países y territorios", "Kosovo"],
  it: ["Europa", "Altri paesi e territori", "Kosovo"],
  pt: ["Europa", "Outros países e territórios", "Kosovo"],
  ar: ["أوروبا", "بلدان وأقاليم أخرى", "كوسوفو"],
  ru: ["Европа", "Другие страны и территории", "Косово"],
  zh: ["欧洲", "其他国家和地区", "科索沃"],
} satisfies Record<LanguageCode, [string, string, string]>;

const availability = {
  tr: {
    noCities: "Bu ülke için katalogda şehir bulunamadı. Başka bir ülke seçebilirsin.",
    noInstitutions: "Eşleşen kurum bulunamadı. Aramayı değiştir veya başka bir şehir seç.",
    partial: "Kataloğun tamamına ulaşılamadı. Yalnızca kayıtlı seçenekler gösteriliyor.",
  },
  en: {
    noCities: "No cities are listed for this country. Try another country.",
    noInstitutions: "No matching institutions. Change the search or select a different city.",
    partial: "The full catalogue is unavailable. Only locally saved options are shown.",
  },
  de: {
    noCities: "Für dieses Land sind keine Städte erfasst. Wähle ein anderes Land.",
    noInstitutions:
      "Keine passende Hochschule gefunden. Ändere die Suche oder wähle eine andere Stadt.",
    partial:
      "Der vollständige Katalog ist nicht verfügbar. Nur lokal gespeicherte Einträge werden angezeigt.",
  },
  fr: {
    noCities: "Aucune ville répertoriée pour ce pays. Choisissez un autre pays.",
    noInstitutions:
      "Aucun établissement trouvé. Modifiez la recherche ou choisissez une autre ville.",
    partial:
      "Le catalogue complet est indisponible. Seules les données enregistrées localement sont affichées.",
  },
  es: {
    noCities: "No hay ciudades registradas para este país. Elige otro país.",
    noInstitutions: "No se encontraron instituciones. Modifica la búsqueda o elige otra ciudad.",
    partial:
      "El catálogo completo no está disponible. Solo se muestran las opciones guardadas localmente.",
  },
  it: {
    noCities: "Nessuna città in catalogo per questo paese. Scegli un altro paese.",
    noInstitutions: "Nessun istituto trovato. Modifica la ricerca o scegli un’altra città.",
    partial:
      "Il catalogo completo non è disponibile. Vengono mostrate solo le opzioni salvate localmente.",
  },
  pt: {
    noCities: "Não há cidades registadas para este país. Escolha outro país.",
    noInstitutions: "Nenhuma instituição encontrada. Altere a pesquisa ou escolha outra cidade.",
    partial:
      "O catálogo completo está indisponível. Apenas são apresentadas opções guardadas localmente.",
  },
  ar: {
    noCities: "لا توجد مدن مسجلة لهذا البلد. اختر بلدًا آخر.",
    noInstitutions: "لا توجد مؤسسات مطابقة. غيّر البحث أو اختر مدينة أخرى.",
    partial: "الدليل الكامل غير متاح. تظهر فقط الخيارات المحفوظة محليًا.",
  },
  ru: {
    noCities: "В каталоге нет городов для этой страны. Выберите другую страну.",
    noInstitutions: "Учебные заведения не найдены. Измените запрос или выберите другой город.",
    partial: "Полный каталог недоступен. Показаны только локально сохранённые варианты.",
  },
  zh: {
    noCities: "目录中没有该国家或地区的城市，请选择其他国家或地区。",
    noInstitutions: "没有找到匹配的院校。请更改搜索条件或选择其他城市。",
    partial: "暂时无法获取完整目录，仅显示本地保存的选项。",
  },
} satisfies Record<LanguageCode, { noCities: string; noInstitutions: string; partial: string }>;

export function discoveryLabels(locale: string) {
  const key = locale.toLowerCase().split(/[-_]/)[0];
  const language = Object.prototype.hasOwnProperty.call(labels, key) ? (key as LanguageCode) : "en";
  const [europe, other, kosovo] = labels[language];
  return { europe, other, kosovo, ...availability[language] };
}
