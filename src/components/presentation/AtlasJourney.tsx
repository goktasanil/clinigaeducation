import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Check } from "lucide-react";
import { CampusScene } from "./CampusScene";
import { journeyProgress, journeyStep, usePresentationMotion } from "@/lib/presentation-motion";
import { presentationCopy } from "@/components/sections/presentation-copy";
import { atlasCopy } from "./atlas-copy";

const PIN_QUERY = "(min-height: 670px)";

export function AtlasJourney() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || "tr";
  const copy = presentationCopy(language);
  const atlas = atlasCopy(language);
  const steps = t("process.steps", { returnObjects: true }) as { title: string; desc: string }[];
  const { paused } = usePresentationMotion();
  const scene = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = scene.current;
    if (!element || paused) return;
    const media = window.matchMedia(PIN_QUERY);
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!media.matches) return;
      const rect = element.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      setActive(
        journeyStep(journeyProgress(rect.top, rect.height, window.innerHeight), steps.length),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
    };
  }, [paused, steps.length]);

  const choose = (index: number) => {
    setActive(index);
    const element = scene.current;
    if (!element || paused || !window.matchMedia(PIN_QUERY).matches) return;
    const rect = element.getBoundingClientRect();
    const target =
      window.scrollY +
      rect.top -
      76 +
      (rect.height - window.innerHeight) * ((index + 0.5) / steps.length);
    window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  };

  return (
    <section
      id="education-journey"
      ref={scene}
      className="atlas-journey"
      data-motion={paused ? "paused" : "active"}
      aria-labelledby="atlas-journey-title"
    >
      <div className="atlas-journey-sticky">
        <div className="container-prose atlas-journey-layout">
          <div className="atlas-journey-intro">
            <p className="atlas-section-label">{t("process.title")}</p>
            <h2 id="atlas-journey-title">{copy.journey}</h2>
            <p>{t("process.subtitle")}</p>
            <ol className="atlas-step-list" aria-label={t("process.title")}>
              {steps.map((step, index) => (
                <li key={step.title} data-active={index === active}>
                  <button
                    type="button"
                    onClick={() => choose(index)}
                    aria-current={index === active ? "step" : undefined}
                  >
                    <span className="atlas-step-marker" aria-hidden="true">
                      {index < active ? <Check /> : String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="atlas-step-title">{step.title}</span>
                      <span className="atlas-step-desc">{step.desc}</span>
                    </span>
                    <ArrowUpRight className="atlas-step-arrow rtl:-rotate-90" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="atlas-plan-column">
            <CampusScene kind="folio" selection={active} />
            <div className="atlas-plan-info">
              <p>{atlas.roadmap}</p>
              <div>
                <span>
                  {copy.chapter} {String(active + 1).padStart(2, "0")}
                </span>
                <h3>{steps[active].title}</h3>
              </div>
              <p>{steps[active].desc}</p>
            </div>
            <a href="/iletisim#randevu" className="atlas-journey-cta">
              {t("cta.primary")}
              <ArrowUpRight className="rtl:-rotate-90" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
