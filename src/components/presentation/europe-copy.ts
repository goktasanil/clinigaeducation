import type { LanguageCode } from "@/i18n";

const labels = {
  tr: {
    all: "Tüm Avrupa",
    regions: "ülke ve bölge",
    guides: "eğitim rehberi",
    intro:
      "Üniversite ve programları karşılaştır. Başvuru tarihlerini, burs seçeneklerini ve taşınmadan önce yapman gerekenleri ülke ülke incele.",
    view: "Rehberleri aç",
    cities: "Şehir rehberleri",
    topics: ["Üniversite ve program", "Başvuru", "Burs ve bütçe", "Varış ve yerleşim"],
  },
  en: {
    all: "All Europe",
    regions: "countries and territories",
    guides: "study guides",
    intro:
      "Compare universities and programmes. Explore application deadlines, funding and the steps to take before you move.",
    view: "View guides",
    cities: "City guides",
    topics: ["Study programmes", "Admissions", "Funding", "Arrival"],
  },
  de: {
    all: "Ganz Europa",
    regions: "Länder und Gebiete",
    guides: "Leitfäden",
    intro:
      "Vergleiche Hochschulen und Studiengänge. Informiere dich über Bewerbungsfristen, Stipendien und die ersten Schritte vor dem Umzug.",
    view: "Leitfäden",
    cities: "Stadtführer",
    topics: ["Studiengänge", "Bewerbung", "Finanzierung", "Ankunft"],
  },
  fr: {
    all: "Toute l’Europe",
    regions: "pays et territoires",
    guides: "guides",
    intro:
      "Comparez les universités et les formations. Consultez les dates de candidature, les bourses et les démarches avant le départ.",
    view: "Voir les guides",
    cities: "Guides des villes",
    topics: ["Formations", "Candidature", "Financement", "Arrivée"],
  },
  it: {
    all: "Tutta l’Europa",
    regions: "paesi e territori",
    guides: "guide",
    intro:
      "Confronta università e corsi. Scopri le scadenze, le borse di studio e come prepararti al trasferimento.",
    view: "Apri le guide",
    cities: "Guide alle città",
    topics: ["Corsi di studio", "Ammissione", "Borse e costi", "Arrivo"],
  },
  es: {
    all: "Toda Europa",
    regions: "países y territorios",
    guides: "guías",
    intro:
      "Compara universidades y programas. Consulta los plazos de solicitud, las becas y los pasos previos a la mudanza.",
    view: "Ver guías",
    cities: "Guías de ciudades",
    topics: ["Programas", "Admisión", "Financiación", "Llegada"],
  },
  pt: {
    all: "Toda a Europa",
    regions: "países e territórios",
    guides: "guias",
    intro:
      "Compare universidades e cursos. Consulte prazos de candidatura, bolsas de estudo e preparativos para a mudança.",
    view: "Guias em inglês",
    cities: "Guias de cidades",
    topics: ["Cursos", "Candidaturas", "Financiamento", "Chegada"],
  },
  ar: {
    all: "أوروبا كلها",
    regions: "دولة ومنطقة",
    guides: "دليلًا دراسيًا",
    intro:
      "قارن بين الجامعات والبرامج وتعرّف على مواعيد التقديم والمنح والخطوات اللازمة قبل الانتقال.",
    view: "تصفح الأدلة",
    cities: "أدلة المدن",
    topics: ["البرامج", "القبول", "التمويل", "الوصول"],
  },
  ru: {
    all: "Вся Европа",
    regions: "стран и территорий",
    guides: "руководств",
    intro:
      "Сравните вузы и программы. Узнайте о сроках подачи заявок, стипендиях и подготовке к переезду.",
    view: "К руководствам",
    cities: "Города",
    topics: ["Программы", "Поступление", "Финансирование", "Переезд"],
  },
  zh: {
    all: "整个欧洲",
    regions: "个国家和地区",
    guides: "份留学指南",
    intro: "比较大学与课程，了解各国申请截止日期、奖学金及出发前的准备事项。",
    view: "查看指南",
    cities: "城市指南",
    topics: ["课程", "申请", "奖学金与预算", "抵达与安顿"],
  },
} satisfies Record<
  LanguageCode,
  {
    all: string;
    regions: string;
    guides: string;
    intro: string;
    view: string;
    cities: string;
    topics: string[];
  }
>;
export const europeCopy = (language: string) =>
  labels[language.split("-")[0] as LanguageCode] ?? labels.en;
