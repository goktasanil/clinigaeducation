import type { LanguageCode } from "@/i18n";
import { buildConsultationEmailLink } from "@/data/site";

const copy = {
  tr: {
    title: "Öğrencilere işletmenizi tanıtın",
    intro:
      "Bu alan işletmelerin reklam talepleri içindir. Bireysel öğrenci ilanları için öğrenci ilanları bölümünü kullanın.",
    brand: "İşletme veya teklif adı",
    category: "Kategori",
    categories: ["Konaklama", "Eğitim", "Kariyer", "Etkinlikler", "Öğrenci hizmetleri", "Diğer"],
    city: "Şehir (isteğe bağlı)",
    start: "Başlangıç (isteğe bağlı)",
    end: "Bitiş (isteğe bağlı)",
    message: "Kısa tanıtım",
    prompt: "Öğrencilere ne sunuyorsunuz? Kimler yararlanabilir?",
    privacy:
      "Kişisel bilgi yazmayın. Taslağı e-posta uygulamanızda inceleyip kendiniz gönderin. Bu form ilan yayımlamaz ve ödeme almaz.",
    preview: "Örnek reklam",
    draft: "E-posta taslağı aç",
    copy: "Talebi kopyala",
    copied: "Reklam talebi kopyalandı.",
    manual: "Metni seçip kopyalayın.",
    plans: "Reklam veren paketleri",
    subject: "Reklam talebi",
  },
  en: {
    title: "Introduce your business to students",
    intro:
      "For business advertising enquiries. Use the listings section for personal student posts.",
    brand: "Business or offer name",
    category: "Category",
    categories: ["Housing", "Education", "Careers", "Events", "Student services", "Other"],
    city: "City (optional)",
    start: "Start (optional)",
    end: "End (optional)",
    message: "Short description",
    prompt: "What do you offer students? Who is it for?",
    privacy:
      "Leave out personal details. Review and send the draft yourself in your email app. This form does not publish ads or take payment.",
    preview: "Sample ad",
    draft: "Open email draft",
    copy: "Copy brief",
    copied: "Enquiry copied.",
    manual: "Select and copy the text.",
    plans: "Advertiser plans",
    subject: "Advertising enquiry",
  },
  de: {
    title: "Stellen Sie Studierenden Ihr Angebot vor",
    intro:
      "Hier können Unternehmen Werbung anfragen. Private studentische Inserate gehören in den Anzeigenbereich.",
    brand: "Unternehmen oder Angebot",
    category: "Kategorie",
    categories: [
      "Wohnen",
      "Bildung",
      "Karriere",
      "Veranstaltungen",
      "Studierendenservice",
      "Sonstiges",
    ],
    city: "Stadt (optional)",
    start: "Beginn (optional)",
    end: "Ende (optional)",
    message: "Kurzbeschreibung",
    prompt: "Was bieten Sie an und für wen?",
    privacy:
      "Bitte keine persönlichen Daten eingeben. Prüfen und senden Sie den Entwurf in Ihrer E-Mail-App. Hier wird weder eine Anzeige veröffentlicht noch eine Zahlung ausgelöst.",
    preview: "Beispielanzeige",
    draft: "E-Mail-Entwurf öffnen",
    copy: "Anfrage kopieren",
    copied: "Anfrage kopiert.",
    manual: "Text auswählen und kopieren.",
    plans: "Tarife für Werbekunden",
    subject: "Werbeanfrage",
  },
  fr: {
    title: "Présentez votre offre aux étudiants",
    intro:
      "Cet espace est réservé aux demandes publicitaires des entreprises. Pour les petites annonces étudiantes, utilisez la rubrique des petites annonces.",
    brand: "Entreprise ou nom de l’offre",
    category: "Catégorie",
    categories: ["Logement", "Formation", "Carrière", "Événements", "Services étudiants", "Autre"],
    city: "Ville (facultatif)",
    start: "Début (facultatif)",
    end: "Fin (facultatif)",
    message: "Description courte",
    prompt: "Que proposez-vous et à qui ?",
    privacy:
      "N’indiquez aucune donnée personnelle. Vérifiez et envoyez le brouillon dans votre messagerie. Aucune annonce n’est publiée et aucun paiement n’est effectué ici.",
    preview: "Exemple de publicité",
    draft: "Ouvrir le brouillon",
    copy: "Copier la demande",
    copied: "Demande copiée.",
    manual: "Sélectionnez et copiez le texte.",
    plans: "Formules annonceurs",
    subject: "Demande publicitaire",
  },
  it: {
    title: "Presenta la tua offerta agli studenti",
    intro:
      "Spazio dedicato alle richieste pubblicitarie delle aziende. Per gli annunci personali degli studenti usa la sezione annunci per studenti.",
    brand: "Nome dell’azienda o dell’offerta",
    category: "Categoria",
    categories: ["Alloggio", "Formazione", "Carriera", "Eventi", "Servizi agli studenti", "Altro"],
    city: "Città (facoltativa)",
    start: "Inizio (facoltativo)",
    end: "Fine (facoltativa)",
    message: "Breve descrizione",
    prompt: "Cosa offri e a chi ti rivolgi?",
    privacy:
      "Non inserire dati personali. Controlla e invia la bozza dalla tua app di posta. Qui non si pubblicano annunci e non si effettuano pagamenti.",
    preview: "Esempio di pubblicità",
    draft: "Apri bozza email",
    copy: "Copia richiesta",
    copied: "Richiesta copiata.",
    manual: "Seleziona e copia il testo.",
    plans: "Piani per inserzionisti",
    subject: "Richiesta pubblicitaria",
  },
  es: {
    title: "Presenta tu oferta a los estudiantes",
    intro:
      "Espacio para solicitudes publicitarias de empresas. Para anuncios personales de estudiantes, utiliza la sección de anuncios para estudiantes.",
    brand: "Nombre de la empresa u oferta",
    category: "Categoría",
    categories: [
      "Alojamiento",
      "Formación",
      "Empleo",
      "Eventos",
      "Servicios para estudiantes",
      "Otra",
    ],
    city: "Ciudad (opcional)",
    start: "Inicio (opcional)",
    end: "Fin (opcional)",
    message: "Descripción breve",
    prompt: "¿Qué ofreces y a quién va dirigido?",
    privacy:
      "No incluyas datos personales. Revisa y envía el borrador desde tu aplicación de correo. Este formulario no publica anuncios ni realiza cobros.",
    preview: "Anuncio de ejemplo",
    draft: "Abrir borrador de correo",
    copy: "Copiar solicitud",
    copied: "Solicitud copiada.",
    manual: "Selecciona y copia el texto.",
    plans: "Planes para anunciantes",
    subject: "Solicitud de publicidad",
  },
  pt: {
    title: "Apresente a sua oferta aos estudantes",
    intro:
      "Área de pedidos de publicidade para empresas. Para anúncios pessoais de estudantes, use a secção de anúncios para estudantes.",
    brand: "Nome da empresa ou oferta",
    category: "Categoria",
    categories: [
      "Alojamento",
      "Formação",
      "Emprego",
      "Eventos",
      "Serviços para estudantes",
      "Outra",
    ],
    city: "Cidade (opcional)",
    start: "Início (opcional)",
    end: "Fim (opcional)",
    message: "Descrição breve",
    prompt: "O que oferece e a quem se destina?",
    privacy:
      "Não inclua dados pessoais. Reveja e envie o rascunho na aplicação de email. Este formulário não publica anúncios nem cobra pagamentos.",
    preview: "Exemplo de anúncio",
    draft: "Abrir rascunho de email",
    copy: "Copiar pedido",
    copied: "Pedido copiado.",
    manual: "Selecione e copie o texto.",
    plans: "Planos para anunciantes",
    subject: "Pedido de publicidade",
  },
  ar: {
    title: "عرّف الطلاب بخدماتك",
    intro:
      "هذا القسم مخصص لطلبات الإعلانات التجارية. للإعلانات الطلابية الشخصية، استخدم قسم الإعلانات.",
    brand: "اسم المؤسسة أو العرض",
    category: "الفئة",
    categories: ["السكن", "التعليم", "الوظائف", "الفعاليات", "خدمات الطلاب", "أخرى"],
    city: "المدينة (اختياري)",
    start: "البداية (اختياري)",
    end: "النهاية (اختياري)",
    message: "وصف موجز",
    prompt: "ماذا تقدم للطلاب؟ ومن يمكنه الاستفادة؟",
    privacy:
      "لا تُدخل بيانات شخصية. راجع المسودة وأرسلها بنفسك من تطبيق البريد. لا ينشر هذا النموذج إعلانًا ولا يُحصّل أي مبلغ.",
    preview: "نموذج إعلان",
    draft: "فتح مسودة بريد إلكتروني",
    copy: "نسخ الطلب",
    copied: "تم نسخ الطلب.",
    manual: "حدّد النص وانسخه.",
    plans: "باقات المعلنين",
    subject: "طلب إعلان تجاري",
  },
  ru: {
    title: "Расскажите студентам о своём предложении",
    intro:
      "Здесь компании могут запросить размещение рекламы. Для личных студенческих объявлений используйте раздел студенческих объявлений.",
    brand: "Компания или название предложения",
    category: "Категория",
    categories: [
      "Жильё",
      "Образование",
      "Карьера",
      "Мероприятия",
      "Услуги для студентов",
      "Другое",
    ],
    city: "Город (необязательно)",
    start: "Начало (необязательно)",
    end: "Окончание (необязательно)",
    message: "Краткое описание",
    prompt: "Что вы предлагаете и для кого?",
    privacy:
      "Не указывайте личные данные. Проверьте черновик и отправьте его из почтового приложения. Форма не публикует рекламу и не списывает деньги.",
    preview: "Пример рекламы",
    draft: "Открыть черновик письма",
    copy: "Скопировать заявку",
    copied: "Заявка скопирована.",
    manual: "Выделите и скопируйте текст.",
    plans: "Тарифы для рекламодателей",
    subject: "Заявка на рекламу",
  },
  zh: {
    title: "向学生介绍您的业务",
    intro: "本区用于企业广告咨询。学生个人信息发布请使用学生分类广告区。",
    brand: "企业或服务名称",
    category: "类别",
    categories: ["住宿", "教育", "就业", "活动", "学生服务", "其他"],
    city: "城市（选填）",
    start: "开始日期（选填）",
    end: "结束日期（选填）",
    message: "简短介绍",
    prompt: "您提供哪些服务？适合哪些学生？",
    privacy: "请勿填写个人信息。在邮件应用中查看草稿并自行发送。此表单不会发布广告或收取费用。",
    preview: "广告示例",
    draft: "打开邮件草稿",
    copy: "复制需求",
    copied: "已复制需求。",
    manual: "请选择并复制文本。",
    plans: "广告主套餐",
    subject: "广告咨询",
  },
} satisfies Record<LanguageCode, Record<string, string | string[]>>;

function advertiserLanguage(language: string): LanguageCode {
  const locale = language.toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(copy, locale) ? (locale as LanguageCode) : "tr";
}

export function advertiserCopy(language: string) {
  return copy[advertiserLanguage(language)];
}

export function advertiserDraft(subject: string, lines: string[]) {
  const body = lines.filter(Boolean).join("\r\n");
  // In mailto: URLs, some clients display form-encoded spaces as literal plus signs.
  const url = buildConsultationEmailLink(subject, body).replaceAll("+", "%20");
  return { body, url };
}
