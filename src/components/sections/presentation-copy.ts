import type { LanguageCode } from "@/i18n";

type PresentationCopy = {
  headline: [string, string];
  pause: string;
  play: string;
  reduced: string;
  scroll: string;
  chapter: string;
  journey: string;
};

const COPY: Record<LanguageCode, PresentationCopy> = {
  tr: {
    headline: ["Hangi ülkede", "okumak istersin?"],
    pause: "Hareketi duraklat",
    play: "Hareketi başlat",
    reduced: "Azaltılmış hareket açık",
    scroll: "Yolculuğu keşfet",
    chapter: "ADIM",
    journey: "Başvurunun beş adımı",
  },
  en: {
    headline: ["Where will you", "study next?"],
    pause: "Pause motion",
    play: "Play motion",
    reduced: "Reduced motion enabled",
    scroll: "Explore the journey",
    chapter: "STEP",
    journey: "From ambition to action.",
  },
  de: {
    headline: ["Wo möchtest du", "studieren?"],
    pause: "Bewegung pausieren",
    play: "Bewegung starten",
    reduced: "Reduzierte Bewegung aktiv",
    scroll: "Die Reise entdecken",
    chapter: "SCHRITT",
    journey: "Vom Ziel zum ersten Schritt.",
  },
  fr: {
    headline: ["Où aimeriez-vous", "étudier ?"],
    pause: "Mettre en pause",
    play: "Activer les animations",
    reduced: "Mouvement réduit activé",
    scroll: "Explorer le parcours",
    chapter: "ÉTAPE",
    journey: "De l’ambition à l’action.",
  },
  it: {
    headline: ["Dove vorresti", "studiare?"],
    pause: "Pausa animazioni",
    play: "Avvia animazioni",
    reduced: "Movimento ridotto attivo",
    scroll: "Esplora il percorso",
    chapter: "PASSO",
    journey: "Dall’obiettivo al primo passo.",
  },
  es: {
    headline: ["¿Dónde quieres", "estudiar?"],
    pause: "Pausar animación",
    play: "Activar animación",
    reduced: "Movimiento reducido activado",
    scroll: "Explora el camino",
    chapter: "PASO",
    journey: "De la ambición a la acción.",
  },
  pt: {
    headline: ["Onde gostaria", "de estudar?"],
    pause: "Pausar animações",
    play: "Ativar animações",
    reduced: "Movimento reduzido ativo",
    scroll: "Explore o percurso",
    chapter: "ETAPA",
    journey: "Do objetivo ao primeiro passo.",
  },
  ar: {
    headline: ["أين تود", "أن تدرس؟"],
    pause: "إيقاف الحركة مؤقتًا",
    play: "تشغيل الحركة",
    reduced: "الحركة المخففة مفعلة",
    scroll: "اكتشف الرحلة",
    chapter: "الخطوة",
    journey: "من الطموح إلى الخطوة الأولى.",
  },
  ru: {
    headline: ["Где вы хотите", "учиться?"],
    pause: "Приостановить анимацию",
    play: "Включить анимацию",
    reduced: "Уменьшение движения включено",
    scroll: "Откройте свой путь",
    chapter: "ШАГ",
    journey: "От цели к первому шагу.",
  },
  zh: {
    headline: ["你想去哪里", "留学？"],
    pause: "暂停动画",
    play: "开启动画",
    reduced: "已启用减少动态效果",
    scroll: "探索旅程",
    chapter: "步骤",
    journey: "从目标迈向行动。",
  },
};

export const presentationCopy = (language: string) =>
  COPY[language.split("-")[0] as LanguageCode] ?? COPY.en;
