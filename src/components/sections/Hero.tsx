import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUpRight, Pause, Play, Compass, ArrowRight } from "lucide-react";
import { EuropePicker } from "@/components/presentation/EuropePicker";
import { guideCount, useStudyDestination } from "@/components/presentation/study-destinations";

import { usePresentationMotion } from "@/lib/presentation-motion";
import { CampusScene } from "@/components/presentation/CampusScene";
import { presentationCopy } from "./presentation-copy";
import evening from "@/assets/campus-evening.webp";

export function Hero() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || "tr";
  const copy = presentationCopy(language);

  const { paused, reduced, toggle } = usePresentationMotion();
  const { selected, options, europe, guideUrl } = useStudyDestination();
  return (
    <section className="atlas-hero" data-sc-act="flow" aria-labelledby="atlas-headline">
      <img
        className="campus-evening"
        src={evening}
        width="1983"
        height="793"
        alt=""
        fetchPriority="high"
      />
      <div className="container-prose campus-cover">
        <div className="campus-copy">
          <div className="campus-lead">
            <p className="campus-eyebrow">
              {options.length} {europe.regions} <span aria-hidden="true">✦</span> {guideCount}{" "}
              {europe.guides}
            </p>
            <h1 id="atlas-headline">
              {copy.headline[0]} <em>{copy.headline[1]}</em>
            </h1>
            <p className="campus-intro">{europe.intro}</p>
          </div>

          <div className="campus-choices">
            <div className="europe-search">
              <EuropePicker />
              <a href={guideUrl}>
                {europe.view}
                <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
              </a>
            </div>
            <div className="campus-actions">
              <a className="atlas-primary" href="/iletisim#randevu">
                {t("cta.primary")}
                <ArrowUpRight className="rtl:-rotate-90" aria-hidden="true" />
              </a>
              <Link to="/quiz">
                <Compass aria-hidden="true" />
                {t("nav.quiz")}
              </Link>
            </div>
            <p>{t("hero.ctaNote")}</p>
          </div>
        </div>
        <CampusScene kind="globe" selection={selected} />

        <div className="campus-controls">
          <a href="#avrupa-atlasi">
            <ArrowDown aria-hidden="true" />
            {copy.scroll}
          </a>
          <button type="button" onClick={toggle} disabled={reduced} aria-pressed={paused}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {reduced ? copy.reduced : paused ? copy.play : copy.pause}
          </button>
        </div>
      </div>
    </section>
  );
}
