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

const hint = {
  tr: "Listede bulamadığın şehir, üniversite veya bölüm için “Diğer” seçeneğini kullan. Elle yazdığın bilgiler doğrulanmış kayıtlara eklenmez.",
  en: "Choose Other for a missing city, institution or program. Your entries stay separate from verified records.",
  fr: "Choisissez Autre si une ville, une université ou une formation manque. Les saisies ne sont pas des données vérifiées.",
  de: "Fehlt eine Stadt, Hochschule oder ein Studiengang, wähle Sonstiges. Eigene Angaben bleiben von geprüften Einträgen getrennt.",
  pt: "Se faltar uma cidade, instituição ou curso, escolhe a última opção para escrever. Os dados introduzidos não são verificados.",
  it: "Se mancano città, ateneo o corso, scegli Altro. I dati inseriti a mano restano separati dai dati verificati.",
  es: "Si falta una ciudad, universidad o programa, selecciona la última opción para escribirlo. Los datos manuales no están verificados.",
  ar: "إذا لم تجد المدينة أو الجامعة أو البرنامج فاختر «أخرى». تظل المدخلات اليدوية منفصلة عن السجلات الموثقة.",
  ru: "Если города, вуза или программы нет в списке, выберите последний вариант. Введённые вручную данные не подтверждены.",
  zh: "如果找不到城市、学校或专业，请选择“其他”手动填写。手动填写的内容不属于已核实的记录。",
} satisfies Record<LanguageCode, string>;

const availability = {
  tr: {
    noCities: "Bu ülke için katalogda şehir bulunamadı. Başka bir ülke seçebilirsin.",
    noInstitutions: "Eşleşen kurum bulunamadı. Aramayı değiştir veya başka bir şehir seç.",
    partial:
      "Bu liste kaynaklardaki kayıtlarla sınırlı. Güncel bölümler için üniversitenin sitesini kontrol et.",
  },
  en: {
    noCities: "No cities are listed for this country. Try another country.",
    noInstitutions: "No matching institutions. Change the search or select a different city.",
    partial:
      "Coverage depends on available records. Check the institution’s website for current programs.",
  },
  de: {
    noCities: "Für dieses Land sind keine Städte erfasst. Wähle ein anderes Land.",
    noInstitutions:
      "Keine passende Hochschule gefunden. Ändere die Suche oder wähle eine andere Stadt.",
    partial:
      "Die Auswahl hängt von den verfügbaren Daten ab. Aktuelle Studiengänge findest du auf der Hochschulwebsite.",
  },
  fr: {
    noCities: "Aucune ville répertoriée pour ce pays. Choisissez un autre pays.",
    noInstitutions:
      "Aucun établissement trouvé. Modifiez la recherche ou choisissez une autre ville.",
    partial:
      "La liste dépend des données disponibles. Vérifiez les formations sur le site de l’établissement.",
  },
  es: {
    noCities: "No hay ciudades registradas para este país. Elige otro país.",
    noInstitutions: "No se encontraron instituciones. Modifica la búsqueda o elige otra ciudad.",
    partial:
      "La lista depende de los datos disponibles. Consulta los programas en la web de la universidad.",
  },
  it: {
    noCities: "Nessuna città in catalogo per questo paese. Scegli un altro paese.",
    noInstitutions: "Nessun istituto trovato. Modifica la ricerca o scegli un’altra città.",
    partial: "La copertura dipende dai dati disponibili. Controlla i corsi sul sito dell’ateneo.",
  },
  pt: {
    noCities: "Não há cidades registadas para este país. Escolha outro país.",
    noInstitutions: "Nenhuma instituição encontrada. Altere a pesquisa ou escolha outra cidade.",
    partial: "A lista depende dos registos disponíveis. Confirma os cursos no site da instituição.",
  },
  ar: {
    noCities: "لا توجد مدن مسجلة لهذا البلد. اختر بلدًا آخر.",
    noInstitutions: "لا توجد مؤسسات مطابقة. غيّر البحث أو اختر مدينة أخرى.",
    partial: "تقتصر القائمة على السجلات المتاحة. تحقّق من البرامج الحالية على موقع الجامعة.",
  },
  ru: {
    noCities: "В каталоге нет городов для этой страны. Выберите другую страну.",
    noInstitutions: "Учебные заведения не найдены. Измените запрос или выберите другой город.",
    partial: "Список ограничен доступными данными. Проверяйте актуальные программы на сайте вуза.",
  },
  zh: {
    noCities: "目录中没有该国家或地区的城市，请选择其他国家或地区。",
    noInstitutions: "没有找到匹配的院校。请更改搜索条件或选择其他城市。",
    partial: "列表仅包含现有记录。请在学校官网核对当前开设的专业。",
  },
} satisfies Record<LanguageCode, { noCities: string; noInstitutions: string; partial: string }>;

export function discoveryLabels(locale: string) {
  const key = locale.toLowerCase().split(/[-_]/)[0];
  const language = Object.prototype.hasOwnProperty.call(labels, key) ? (key as LanguageCode) : "en";
  const [europe, other, kosovo] = labels[language];
  return { europe, other, kosovo, hint: hint[language], ...availability[language] };
}
