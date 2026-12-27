import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUpRight, Pause, Play, Compass, ArrowRight } from "lucide-react";
import { JournalPhotoCredit } from "@/components/blog/JournalPhotoCredit";
import {
  STUDY_DESTINATIONS,
  useStudyDestination,
} from "@/components/presentation/study-destinations";
import { atlasCopy } from "@/components/presentation/atlas-copy";
import { usePresentationMotion } from "@/lib/presentation-motion";
import { CampusScene } from "@/components/presentation/CampusScene";
import { presentationCopy } from "./presentation-copy";
import evening from "@/assets/campus-evening.webp";

export function Hero() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || "tr";
  const copy = presentationCopy(language);
  const atlas = atlasCopy(language);
  const { paused, reduced, toggle } = usePresentationMotion();
  const { selected, select, destination, countryName, countryNameFor, guideUrl } =
    useStudyDestination();
  return (
    <section className="atlas-hero" data-sc-act="flow" aria-labelledby="atlas-headline">
      <img
        className="campus-evening"
        src={evening}
        width="1962"
        height="801"
        alt=""
        fetchPriority="high"
      />
      <div className="container-prose campus-cover">
        <div className="campus-copy">
          <div className="campus-lead">
            <p className="campus-eyebrow">{t("hero.title")}</p>
            <h1 id="atlas-headline">
              {copy.headline[0]} <em>{copy.headline[1]}</em>
            </h1>
            <p className="campus-intro">{t("hero.subtitle")}</p>
          </div>

          <div className="campus-choices">
            <div role="group" className="campus-countries" aria-label={atlas.choose}>
              {STUDY_DESTINATIONS.map((place, index) => (
                <button
                  key={place.code}
                  type="button"
                  onClick={() => select(index)}
                  aria-pressed={selected === index}
                >
                  <span aria-hidden="true" data-flag={place.code} />
                  {countryNameFor(place.code)}
                </button>
              ))}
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
        <figure className="campus-guide">
          <a href={guideUrl}>
            <img
              key={destination.code}
              src={`${import.meta.env.BASE_URL}scrollcraft/images/${destination.image}`}
              alt=""
              width={destination.photo.width}
              height={destination.photo.height}
              style={{ objectPosition: destination.position }}
            />
            <span aria-live="polite">
              <strong>
                {destination.city} <span>· {countryName}</span>
              </strong>
              <span>
                {atlas.explore}
                <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
              </span>
            </span>
          </a>
          <JournalPhotoCredit photo={destination.photo} />
        </figure>
        <div className="campus-controls">
          <a href="#education-journey">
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
