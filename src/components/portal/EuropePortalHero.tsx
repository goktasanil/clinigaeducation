import { ArrowDown, ArrowDownRight, GraduationCap, Megaphone, Pause, Play } from "lucide-react";
import type { LanguageCode } from "@/i18n";
import { usePresentationMotion } from "@/lib/presentation-motion";
import { presentationCopy } from "@/components/sections/presentation-copy";
import { CampusScene } from "@/components/presentation/CampusScene";
import { usePortalPaymentsCopy } from "./portal-payments-copy";
import "./europe-portal.css";

export type Audience = "student" | "advertiser";
type Intro = {
  label: string;
  title: string;
  accent: string;
  body: string;
  primary: string;
  secondary: string;
};
const copy = {
  tr: {
    student: {
      label: "Öğrenciyim",
      title: "Avrupa’da",
      accent: "öğrenci ol.",
      body: "Şehirleri keşfet, üniversitelerin programlarına göz at. Ev arkadaşı, konaklama ve iş ilanlarını tek yerde bul.",
      primary: "Program ara",
      secondary: "Öğrenci ilanları",
    },
    advertiser: {
      label: "Reklam vermek istiyorum",
      title: "Öğrencilere",
      accent: "ulaşın.",
      body: "Avrupa genelinde veya seçtiğiniz bir şehirde öğrencilere sunacağınız hizmeti tanıtın. Reklamınızı hazırlayın ve önizleyin.",
      primary: "Reklam hazırla",
      secondary: "Paketleri incele",
    },
  },
  en: {
    student: {
      label: "Student",
      title: "Study in",
      accent: "Europe.",
      body: "Explore cities and university programs. Browse student housing, roommate ads and jobs in one place.",
      primary: "Find a program",
      secondary: "Student listings",
    },
    advertiser: {
      label: "Advertiser",
      title: "Reach",
      accent: "students.",
      body: "Introduce your services to students across Europe or in one city. Create a campaign brief and preview your ad.",
      primary: "Create an ad",
      secondary: "Explore plans",
    },
  },
  de: {
    student: {
      label: "Studierende",
      title: "Studieren in",
      accent: "Europa.",
      body: "Entdecke Städte und Studiengänge. Finde Wohnraum, Mitbewohner und Jobs an einem Ort.",
      primary: "Studiengang finden",
      secondary: "Anzeigen",
    },
    advertiser: {
      label: "Werbung schalten",
      title: "Studierende",
      accent: "erreichen.",
      body: "Stellen Sie Ihr Angebot in ganz Europa oder in einer Stadt vor. Entwerfen Sie Ihre Anzeige und prüfen Sie die Vorschau.",
      primary: "Anzeige gestalten",
      secondary: "Tarife ansehen",
    },
  },
  it: {
    student: {
      label: "Studio",
      title: "Studia in",
      accent: "Europa.",
      body: "Esplora città e corsi universitari. Trova annunci per alloggi, coinquilini e lavoro in un unico posto.",
      primary: "Cerca un corso",
      secondary: "Annunci studenti",
    },
    advertiser: {
      label: "Pubblicità",
      title: "Raggiungi",
      accent: "gli studenti.",
      body: "Presenta i tuoi servizi agli studenti in tutta Europa o in una città. Prepara l’annuncio e guarda l’anteprima.",
      primary: "Crea un annuncio",
      secondary: "Vedi i piani",
    },
  },
  fr: {
    student: {
      label: "Étudiants",
      title: "Étudier en",
      accent: "Europe.",
      body: "Explorez les villes et les formations universitaires. Retrouvez les offres de logement, de colocation et d’emploi.",
      primary: "Trouver un cursus",
      secondary: "Petites annonces",
    },
    advertiser: {
      label: "Annonceurs",
      title: "Touchez",
      accent: "les étudiants.",
      body: "Présentez vos services aux étudiants en Europe ou dans une ville précise. Créez votre annonce et prévisualisez-la.",
      primary: "Créer une annonce",
      secondary: "Voir les offres",
    },
  },
  es: {
    student: {
      label: "Estudiantes",
      title: "Estudia en",
      accent: "Europa.",
      body: "Descubre ciudades y programas universitarios. Encuentra alojamiento, compañeros de piso y empleo en un solo lugar.",
      primary: "Buscar programas",
      secondary: "Anuncios",
    },
    advertiser: {
      label: "Anunciantes",
      title: "Llega a los",
      accent: "estudiantes.",
      body: "Presenta tus servicios en toda Europa o en una ciudad. Prepara tu campaña y obtén una vista previa del anuncio.",
      primary: "Crear anuncio",
      secondary: "Ver planes",
    },
  },
  pt: {
    student: {
      label: "Estudantes",
      title: "Estuda na",
      accent: "Europa.",
      body: "Explora cidades e cursos universitários. Encontra alojamento, colegas de casa e emprego num só lugar.",
      primary: "Procurar cursos",
      secondary: "Anúncios",
    },
    advertiser: {
      label: "Anunciantes",
      title: "Chegue aos",
      accent: "estudantes.",
      body: "Apresente os seus serviços na Europa ou numa cidade específica. Prepare a sua campanha e pré-visualize o anúncio.",
      primary: "Criar anúncio",
      secondary: "Ver planos",
    },
  },
  ru: {
    student: {
      label: "Студентам",
      title: "Учёба в",
      accent: "Европе.",
      body: "Изучайте города и программы вузов. Ищите жильё, соседей и работу в одном месте.",
      primary: "Найти программу",
      secondary: "Объявления",
    },
    advertiser: {
      label: "Рекламодателям",
      title: "Расскажите",
      accent: "студентам.",
      body: "Представьте свои услуги в одном городе или по всей Европе. Составьте заявку и посмотрите, как будет выглядеть реклама.",
      primary: "Создать рекламу",
      secondary: "Тарифы",
    },
  },
  ar: {
    student: {
      label: "للطلاب",
      title: "ادرس في",
      accent: "أوروبا",
      body: "استكشف المدن والبرامج الجامعية وابحث عن سكن وزملاء للسكن وفرص عمل في مكان واحد.",
      primary: "ابحث عن برنامج",
      secondary: "إعلانات الطلاب",
    },
    advertiser: {
      label: "للمعلنين",
      title: "تواصل مع",
      accent: "الطلاب",
      body: "عرّف الطلاب بخدماتك في مدينة واحدة أو في أنحاء أوروبا. جهّز طلبك وعاين إعلانك.",
      primary: "إعداد إعلان",
      secondary: "عرض الباقات",
    },
  },
  zh: {
    student: {
      label: "学生",
      title: "探索欧洲",
      accent: "大学生活",
      body: "了解城市与大学课程，在这里查找学生住宿、室友和工作机会。",
      primary: "查找课程",
      secondary: "学生信息",
    },
    advertiser: {
      label: "广告主",
      title: "面向学生",
      accent: "推广服务",
      body: "向全欧洲或某个城市的学生介绍您的服务。填写推广需求并预览广告。",
      primary: "制作广告",
      secondary: "查看套餐",
    },
  },
} satisfies Record<LanguageCode, Record<Audience, Intro>>;

export function EuropePortalHero({
  audience,
  onChange,
}: {
  audience: Audience;
  onChange: (value: Audience) => void;
}) {
  const { locale } = usePortalPaymentsCopy();
  const text = Object.hasOwn(copy, locale) ? copy[locale as LanguageCode] : copy.en;
  const student = audience === "student";
  const info = text[audience];
  const { paused, reduced, toggle } = usePresentationMotion();
  const motion = presentationCopy(locale);
  const motionLabel = reduced ? motion.reduced : paused ? motion.play : motion.pause;
  return (
    <section className="portal-cover" aria-labelledby="portal-cover-title" data-mode={audience}>
      <div className="container-prose portal-frame">
        <div className="portal-intro">
          <div
            className="portal-choice"
            role="group"
            aria-label={text.student.label + " / " + text.advertiser.label}
          >
            {(["student", "advertiser"] as const).map((key) => {
              const Icon = key === "student" ? GraduationCap : Megaphone;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={audience === key}
                  onClick={() => onChange(key)}
                >
                  <Icon size={18} aria-hidden="true" />
                  {text[key].label}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h1 id="portal-cover-title">
              {info.title} <em>{info.accent}</em>
            </h1>
            <p>{info.body}</p>
          </div>
          <div className="portal-actions">
            <a href={student ? "#kesfet" : "#reklam"}>
              {info.primary}
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a href={student ? "#community" : "#uyelik"} onClick={() => onChange(audience)}>
              {info.secondary}
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="portal-sky">
          <svg
            aria-hidden="true"
            className="portal-lines"
            viewBox="0 0 600 600"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <ellipse
              cx="300"
              cy="333"
              rx="296"
              ry="154"
              transform="rotate(-22 300 333)"
              strokeDasharray="4 8"
            />
            <ellipse
              cx="300"
              cy="333"
              rx="272"
              ry="166"
              transform="rotate(16 300 333)"
              opacity=".33"
            />
            <g fill="#ffd594" stroke="none">
              <path d="M124 92l3 11 11 3-11 3-3 11-3-11-11-3 11-3zM517 202l2 8 8 2-8 2-2 8-2-8-8-2 8-2zM45 372l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
              <circle cx="471" cy="100" r="2" />
              <circle cx="88" cy="180" r="2" />
              <circle cx="534" cy="447" r="3" />
            </g>
          </svg>
          <CampusScene kind="portal" selection={student ? 0 : 1} />
          <button
            className="portal-motion"
            type="button"
            onClick={toggle}
            disabled={reduced}
            aria-pressed={paused}
            title={motionLabel}
            aria-label={motionLabel}
          >
            {paused ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
