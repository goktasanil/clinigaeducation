import { useTranslation } from "react-i18next";

import type { LanguageCode } from "@/i18n";

export type MarketplaceKind =
  | "housing"
  | "dormitory"
  | "roommates"
  | "marketplace"
  | "jobs"
  | "services"
  | "scholarships"
  | "community";

type MarketplaceCopy = {
  eyebrow: string;
  title: string;
  description: string;
  all: string;
  search: string;
  searchPlaceholder: string;
  city: string;
  cityPlaceholder: string;
  budget: string;
  currency: string;
  budgetHint: string;
  grid: string;
  list: string;
  post: string;
  saved: string;
  loading: string;
  error: string;
  retry: string;
  emptyTitle: string;
  emptyDescription: string;
  clear: string;
  details: string;
  contact: string;
  priceOnRequest: string;
  verified: string;
  global: string;
  more: string;
  results: string;
  notice: string;
  published: string;
  close: string;
  categories: Record<MarketplaceKind, string>;
};

const COPY: Record<LanguageCode, MarketplaceCopy> = {
  pt: {
    eyebrow: "Vida de estudante",
    title: "Encontre o que precisa na nova cidade",
    description:
      "Alojamento, bens essenciais, trabalho e contactos locais. Explore anúncios publicados para o país, a cidade e a universidade selecionados.",
    all: "Todos",
    search: "Pesquisar anúncios",
    searchPlaceholder: "Quarto, bicicleta, aulas de línguas…",
    city: "Cidade",
    cityPlaceholder: "Nome da cidade",
    budget: "Preço máximo",
    currency: "Moeda",
    budgetHint:
      "O orçamento apresenta apenas anúncios com preço na moeda selecionada; não é feita conversão cambial.",
    grid: "Vista de cartões",
    list: "Vista de lista",
    post: "Pedir publicação",
    saved: "O meu espaço de trabalho",
    loading: "A carregar anúncios publicados…",
    error:
      "Não é possível carregar anúncios agora. Tente novamente ou continue para o espaço de trabalho.",
    retry: "Tentar novamente",
    emptyTitle: "Sem correspondências nos anúncios recentes",
    emptyDescription: "Experimente menos filtros ou outra cidade.",
    clear: "Limpar filtros",
    details: "Ver anúncio",
    contact: "Perguntar por e-mail",
    priceOnRequest: "Preço não indicado",
    verified: "Verificação do anúncio registada",
    global: "Anúncio global",
    more: "Mostrar mais anúncios",
    results: "Correspondências nos anúncios recentes",
    notice: "Pode enviar o pedido por e-mail à CliniGA. O envio não garante a publicação.",
    published: "Publicado",
    close: "Fechar",
    categories: {
      housing: "Casas e quartos",
      dormitory: "Alojamento de estudantes",
      roommates: "Colegas de casa",
      marketplace: "Segunda mão",
      jobs: "Empregos e estágios",
      services: "Serviços locais",
      scholarships: "Bolsas",
      community: "Comunidade",
    },
  },

  tr: {
    eyebrow: "Öğrenci yaşamı",
    title: "Yeni şehrinde ihtiyacın olanları bul",
    description:
      "Konaklama, eşya, iş ve yerel bağlantılar. Seçtiğin ülke, şehir ve üniversiteye göre yayımlanan ilanları keşfet.",
    all: "Tümü",
    search: "İlan ara",
    searchPlaceholder: "Oda, bisiklet, dil dersi…",
    city: "Şehir",
    cityPlaceholder: "Şehir adı",
    budget: "En yüksek fiyat",
    currency: "Para birimi",
    budgetHint:
      "Bütçe filtresi yalnızca seçilen para birimindeki fiyatlı ilanları gösterir; kur dönüşümü yapılmaz.",
    grid: "Kart görünümü",
    list: "Liste görünümü",
    post: "İlan talebi hazırla",
    saved: "Çalışma alanım",
    loading: "Yayımlanan ilanlar yükleniyor…",
    error: "İlanlar şu anda yüklenemiyor. Yeniden deneyebilir veya çalışma alanına geçebilirsin.",
    retry: "Yeniden dene",
    emptyTitle: "Son ilanlarda eşleşme bulunamadı",
    emptyDescription: "Daha az filtreyle ara veya başka bir şehir dene.",
    clear: "Filtreleri temizle",
    details: "İlanı incele",
    contact: "İlanı e-postayla sor",
    priceOnRequest: "Fiyat belirtilmemiş",
    verified: "İlan doğrulaması mevcut",
    global: "Küresel ilan",
    more: "Daha fazla ilan göster",
    results: "Son ilanlarda eşleşen",
    notice: "Talebini e-posta ile CliniGA’ya iletebilirsin. İlanlar otomatik yayımlanmaz.",
    published: "Yayımlanma",
    close: "Kapat",
    categories: {
      housing: "Ev & oda",
      dormitory: "Öğrenci yurdu",
      roommates: "Ev arkadaşı",
      marketplace: "İkinci el",
      jobs: "İş & staj",
      services: "Yerel hizmetler",
      scholarships: "Burslar",
      community: "Topluluk",
    },
  },
  en: {
    eyebrow: "Student life",
    title: "Find what you need in your new city",
    description:
      "Housing, essentials, work and local connections. Explore published listings for your selected country, city and university.",
    all: "All",
    search: "Search listings",
    searchPlaceholder: "Room, bicycle, language lesson…",
    city: "City",
    cityPlaceholder: "City name",
    budget: "Maximum price",
    currency: "Currency",
    budgetHint:
      "A budget shows only priced listings in the selected currency; no currency conversion is applied.",
    grid: "Card view",
    list: "List view",
    post: "Request a listing",
    saved: "My workspace",
    loading: "Loading published listings…",
    error: "Listings cannot be loaded right now. Retry or continue to your workspace.",
    retry: "Try again",
    emptyTitle: "No matches in recent listings",
    emptyDescription: "Try fewer filters or a different city.",
    clear: "Clear filters",
    details: "View listing",
    contact: "Ask by email",
    priceOnRequest: "Price not specified",
    verified: "Listing verification recorded",
    global: "Global listing",
    more: "Show more listings",
    results: "Matches among recent listings",
    notice: "Email your request to CliniGA. Listings are not published automatically.",
    published: "Published",
    close: "Close",
    categories: {
      housing: "Homes & rooms",
      dormitory: "Student housing",
      roommates: "Roommates",
      marketplace: "Second-hand",
      jobs: "Jobs & internships",
      services: "Local services",
      scholarships: "Scholarships",
      community: "Community",
    },
  },
  de: {
    eyebrow: "Studierendenleben",
    title: "Finde, was du in deiner neuen Stadt brauchst",
    description:
      "Wohnen, Ausstattung, Arbeit und Kontakte. Entdecke veröffentlichte Anzeigen für dein gewähltes Land, deine Stadt und Hochschule.",
    all: "Alle",
    search: "Anzeigen suchen",
    searchPlaceholder: "Zimmer, Fahrrad, Sprachunterricht…",
    city: "Stadt",
    cityPlaceholder: "Stadtname",
    budget: "Höchstpreis",
    currency: "Währung",
    budgetHint:
      "Der Budgetfilter zeigt nur bepreiste Anzeigen in der gewählten Währung; ohne Währungsumrechnung.",
    grid: "Kartenansicht",
    list: "Listenansicht",
    post: "Inserat anfragen",
    saved: "Mein Arbeitsbereich",
    loading: "Veröffentlichte Anzeigen werden geladen…",
    error:
      "Anzeigen können gerade nicht geladen werden. Versuche es erneut oder öffne deinen Arbeitsbereich.",
    retry: "Erneut versuchen",
    emptyTitle: "Keine Treffer in den neuesten Anzeigen",
    emptyDescription: "Versuche es mit weniger Filtern oder einer anderen Stadt.",
    clear: "Filter zurücksetzen",
    details: "Anzeige ansehen",
    contact: "Per E-Mail anfragen",
    priceOnRequest: "Preis nicht angegeben",
    verified: "Anzeigenprüfung erfasst",
    global: "Globale Anzeige",
    more: "Weitere Anzeigen anzeigen",
    results: "Treffer unter den neuesten Anzeigen",
    notice:
      "Anfragen gehen per E-Mail an CliniGA. Anzeigen werden nicht automatisch veröffentlicht.",
    published: "Veröffentlicht",
    close: "Schließen",
    categories: {
      housing: "Wohnungen & Zimmer",
      dormitory: "Wohnheime",
      roommates: "Mitbewohner",
      marketplace: "Secondhand",
      jobs: "Jobs & Praktika",
      services: "Lokale Dienste",
      scholarships: "Stipendien",
      community: "Community",
    },
  },
  fr: {
    eyebrow: "Vie étudiante",
    title: "Trouve l’essentiel dans ta nouvelle ville",
    description:
      "Logement, équipement, emploi et contacts. Explore les annonces publiées pour le pays, la ville et l’université sélectionnés.",
    all: "Tout",
    search: "Rechercher une annonce",
    searchPlaceholder: "Chambre, vélo, cours de langue…",
    city: "Ville",
    cityPlaceholder: "Nom de la ville",
    budget: "Prix maximal",
    currency: "Devise",
    budgetHint:
      "Le budget affiche uniquement les annonces tarifées dans la devise sélectionnée, sans conversion.",
    grid: "Vue cartes",
    list: "Vue liste",
    post: "Proposer une annonce",
    saved: "Mon espace",
    loading: "Chargement des annonces publiées…",
    error: "Les annonces ne peuvent pas être chargées. Réessaie ou ouvre ton espace.",
    retry: "Réessayer",
    emptyTitle: "Aucune annonce récente ne correspond",
    emptyDescription: "Essayez moins de filtres ou une autre ville.",
    clear: "Effacer les filtres",
    details: "Voir l’annonce",
    contact: "Poser une question par e-mail",
    priceOnRequest: "Prix non précisé",
    verified: "Vérification de l’annonce enregistrée",
    global: "Annonce internationale",
    more: "Afficher plus d’annonces",
    results: "Résultats parmi les annonces récentes",
    notice: "Adressez votre demande par e-mail à CliniGA. La publication est soumise à examen.",
    published: "Publication",
    close: "Fermer",
    categories: {
      housing: "Logements & chambres",
      dormitory: "Résidences étudiantes",
      roommates: "Colocataires",
      marketplace: "Seconde main",
      jobs: "Emplois & stages",
      services: "Services locaux",
      scholarships: "Bourses",
      community: "Communauté",
    },
  },
  it: {
    eyebrow: "Vita studentesca",
    title: "Trova ciò che serve nella tua nuova città",
    description:
      "Alloggi, oggetti, lavoro e contatti. Esplora gli annunci pubblicati per il paese, la città e l’università selezionati.",
    all: "Tutti",
    search: "Cerca annunci",
    searchPlaceholder: "Stanza, bicicletta, lezione di lingua…",
    city: "Città",
    cityPlaceholder: "Nome della città",
    budget: "Prezzo massimo",
    currency: "Valuta",
    budgetHint:
      "Il budget mostra solo annunci con prezzo nella valuta selezionata, senza conversione.",
    grid: "Vista schede",
    list: "Vista elenco",
    post: "Proponi un annuncio",
    saved: "Il mio spazio",
    loading: "Caricamento degli annunci pubblicati…",
    error: "Impossibile caricare gli annunci. Riprova o apri il tuo spazio di lavoro.",
    retry: "Riprova",
    emptyTitle: "Nessuna corrispondenza negli annunci recenti",
    emptyDescription: "Prova con meno filtri o cambia città.",
    clear: "Cancella i filtri",
    details: "Vedi annuncio",
    contact: "Chiedi via e-mail",
    priceOnRequest: "Prezzo non specificato",
    verified: "Verifica dell’annuncio registrata",
    global: "Annuncio globale",
    more: "Mostra altri annunci",
    results: "Corrispondenze tra gli annunci recenti",
    notice:
      "Invia la richiesta via e-mail a CliniGA. Gli annunci non vengono pubblicati automaticamente.",
    published: "Pubblicato",
    close: "Chiudi",
    categories: {
      housing: "Case & stanze",
      dormitory: "Residenze studentesche",
      roommates: "Coinquilini",
      marketplace: "Seconda mano",
      jobs: "Lavoro & tirocini",
      services: "Servizi locali",
      scholarships: "Borse di studio",
      community: "Comunità",
    },
  },
  es: {
    eyebrow: "Vida estudiantil",
    title: "Encuentra lo que necesitas en tu nueva ciudad",
    description:
      "Alojamiento, artículos, empleo y contactos. Explora anuncios publicados para el país, la ciudad y la universidad que elijas.",
    all: "Todos",
    search: "Buscar anuncios",
    searchPlaceholder: "Habitación, bicicleta, clase de idiomas…",
    city: "Ciudad",
    cityPlaceholder: "Nombre de la ciudad",
    budget: "Precio máximo",
    currency: "Moneda",
    budgetHint:
      "El presupuesto muestra solo anuncios con precio en la moneda elegida, sin conversión.",
    grid: "Vista de tarjetas",
    list: "Vista de lista",
    post: "Proponer anuncio",
    saved: "Mi espacio",
    loading: "Cargando anuncios publicados…",
    error: "No se pueden cargar los anuncios. Inténtalo de nuevo o abre tu espacio.",
    retry: "Reintentar",
    emptyTitle: "No hay coincidencias entre los anuncios recientes",
    emptyDescription: "Prueba con menos filtros o cambia de ciudad.",
    clear: "Borrar filtros",
    details: "Ver anuncio",
    contact: "Consultar por correo",
    priceOnRequest: "Precio no indicado",
    verified: "Verificación del anuncio registrada",
    global: "Anuncio global",
    more: "Mostrar más anuncios",
    results: "Coincidencias entre los anuncios recientes",
    notice: "Envía tu solicitud por correo a CliniGA. Los anuncios no se publican automáticamente.",
    published: "Publicado",
    close: "Cerrar",
    categories: {
      housing: "Viviendas & habitaciones",
      dormitory: "Residencias estudiantiles",
      roommates: "Compañeros de piso",
      marketplace: "Segunda mano",
      jobs: "Empleo & prácticas",
      services: "Servicios locales",
      scholarships: "Becas",
      community: "Comunidad",
    },
  },
  ar: {
    eyebrow: "الحياة الطلابية",
    title: "اعثر على احتياجاتك في مدينتك الجديدة",
    description:
      "السكن والمستلزمات والعمل والعلاقات المحلية. تصفّح الإعلانات المنشورة حسب البلد والمدينة والجامعة التي تختارها.",
    all: "الكل",
    search: "البحث في الإعلانات",
    searchPlaceholder: "غرفة، دراجة، درس لغة…",
    city: "المدينة",
    cityPlaceholder: "اسم المدينة",
    budget: "أعلى سعر",
    currency: "العملة",
    budgetHint:
      "يعرض مرشح الميزانية الإعلانات المسعّرة بالعملة المختارة فقط، من دون تحويل العملات.",
    grid: "عرض البطاقات",
    list: "عرض القائمة",
    post: "إعداد طلب إعلان",
    saved: "مساحة عملي",
    loading: "جارٍ تحميل الإعلانات المنشورة…",
    error: "تعذّر تحميل الإعلانات حاليًا. أعد المحاولة أو افتح مساحة عملك.",
    retry: "إعادة المحاولة",
    emptyTitle: "لا توجد نتائج مطابقة ضمن أحدث الإعلانات",
    emptyDescription: "جرّب تقليل عوامل التصفية أو اختر مدينة أخرى.",
    clear: "مسح المرشحات",
    details: "عرض الإعلان",
    contact: "استفسر عبر البريد",
    priceOnRequest: "السعر غير محدد",
    verified: "توجد مراجعة لتوثيق الإعلان",
    global: "إعلان عالمي",
    more: "عرض المزيد من الإعلانات",
    results: "نتائج مطابقة بين أحدث الإعلانات",
    notice: "يمكنك إرسال الطلب إلى CliniGA بالبريد الإلكتروني. لا تُنشر الإعلانات تلقائيًا.",
    published: "تاريخ النشر",
    close: "إغلاق",
    categories: {
      housing: "منازل وغرف",
      dormitory: "سكن طلابي",
      roommates: "شركاء سكن",
      marketplace: "مستعمل",
      jobs: "عمل وتدريب",
      services: "خدمات محلية",
      scholarships: "منح دراسية",
      community: "المجتمع",
    },
  },
  ru: {
    eyebrow: "Студенческая жизнь",
    title: "Найдите нужное в вашем новом городе",
    description:
      "Жильё, вещи, работа и местные знакомства. Смотрите опубликованные объявления по выбранной стране, городу и университету.",
    all: "Все",
    search: "Поиск объявлений",
    searchPlaceholder: "Комната, велосипед, урок языка…",
    city: "Город",
    cityPlaceholder: "Название города",
    budget: "Максимальная цена",
    currency: "Валюта",
    budgetHint:
      "Фильтр бюджета показывает только объявления с ценой в выбранной валюте, без конвертации.",
    grid: "Карточки",
    list: "Список",
    post: "Подать заявку",
    saved: "Моё рабочее пространство",
    loading: "Загрузка опубликованных объявлений…",
    error:
      "Сейчас не удаётся загрузить объявления. Повторите попытку или откройте рабочее пространство.",
    retry: "Повторить",
    emptyTitle: "В последних объявлениях совпадений нет",
    emptyDescription: "Сократите число фильтров или смените город.",
    clear: "Сбросить фильтры",
    details: "Посмотреть объявление",
    contact: "Спросить по почте",
    priceOnRequest: "Цена не указана",
    verified: "Проверка объявления зарегистрирована",
    global: "Глобальное объявление",
    more: "Показать ещё объявления",
    results: "Совпадения среди последних объявлений",
    notice:
      "Отправьте заявку в CliniGA по электронной почте. Объявления не публикуются автоматически.",
    published: "Опубликовано",
    close: "Закрыть",
    categories: {
      housing: "Дома и комнаты",
      dormitory: "Общежития",
      roommates: "Соседи по жилью",
      marketplace: "Подержанные вещи",
      jobs: "Работа и стажировки",
      services: "Местные услуги",
      scholarships: "Стипендии",
      community: "Сообщество",
    },
  },
  zh: {
    eyebrow: "学生生活",
    title: "找到新城市生活所需",
    description: "住宿、生活用品、工作与本地联系。按所选国家、城市和大学浏览已发布的信息。",
    all: "全部",
    search: "搜索信息",
    searchPlaceholder: "房间、自行车、语言课程…",
    city: "城市",
    cityPlaceholder: "城市名称",
    budget: "最高价格",
    currency: "币种",
    budgetHint: "预算筛选仅显示所选币种且标明价格的信息，不进行汇率换算。",
    grid: "卡片视图",
    list: "列表视图",
    post: "申请发布信息",
    saved: "我的工作空间",
    loading: "正在加载已发布信息…",
    error: "暂时无法加载信息。请重试或进入工作空间。",
    retry: "重试",
    emptyTitle: "近期信息中未找到匹配项",
    emptyDescription: "请减少筛选条件或更换城市。",
    clear: "清除筛选",
    details: "查看详情",
    contact: "通过邮件咨询",
    priceOnRequest: "未注明价格",
    verified: "已记录信息核验",
    global: "全球信息",
    more: "显示更多信息",
    results: "最新信息中的匹配结果",
    notice: "请通过电子邮件向 CliniGA 提交申请。信息不会自动发布。",
    published: "发布时间",
    close: "关闭",
    categories: {
      housing: "住房与房间",
      dormitory: "学生宿舍",
      roommates: "室友",
      marketplace: "二手物品",
      jobs: "工作与实习",
      services: "本地服务",
      scholarships: "奖学金",
      community: "学生社区",
    },
  },
};

export function usePortalMarketplaceCopy() {
  const { i18n } = useTranslation();
  const raw = (i18n.resolvedLanguage || i18n.language || "tr").split("-")[0];
  const locale: LanguageCode = Object.prototype.hasOwnProperty.call(COPY, raw)
    ? (raw as LanguageCode)
    : "tr";
  return { copy: COPY[locale], locale };
}
