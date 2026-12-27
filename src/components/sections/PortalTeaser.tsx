import {
  ArrowUpRight,
  Landmark,
  BookOpenCheck,
  Wallet,
  PlaneLanding,
  MapPin,
  Globe2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStudyDestination } from "@/components/presentation/study-destinations";
import { EuropePicker } from "@/components/presentation/EuropePicker";
import { atlasCopy } from "@/components/presentation/atlas-copy";
import { EUROPE_GUIDE_TOPICS } from "@/data/europe-blog/types";
import { EUROPEAN_CITY_GUIDES } from "@/data/european-city-guides";

const ICONS = [Landmark, BookOpenCheck, Wallet, PlaneLanding];

export function PortalTeaser() {
  const { t, i18n } = useTranslation();
  const atlas = atlasCopy(i18n.resolvedLanguage || "tr");
  const { destination, countryName, guideUrl, portalUrl, europe, topicUrl } = useStudyDestination();
  const cities = EUROPEAN_CITY_GUIDES.filter((city) => city.countryCode === destination?.code);
  return (
    <section className="europe-desk" id="avrupa-atlasi" aria-labelledby="europe-desk-title">
      <div className="container-prose">
        <div className="europe-desk-intro">
          <p className="campus-eyebrow">CliniGA Education</p>
          <h2 id="europe-desk-title">{atlas.explore}</h2>
          <EuropePicker />
          <div className="europe-links">
            <a href={portalUrl}>
              <Globe2 aria-hidden="true" />
              {t("nav.portal")}
              <ArrowUpRight aria-hidden="true" className="rtl:-rotate-90" />
            </a>
            <a href="/sehir-rehberleri">
              <MapPin aria-hidden="true" />
              {europe.cities}
              <ArrowUpRight aria-hidden="true" className="rtl:-rotate-90" />
            </a>
          </div>
        </div>
        <div className="europe-topics">
          <a href={guideUrl} className="europe-topic-title" aria-live="polite">
            {countryName}
            <ArrowUpRight className="rtl:-rotate-90" aria-hidden="true" />
          </a>
          {EUROPE_GUIDE_TOPICS.map((topic, i) => {
            const Icon = ICONS[i];
            return (
              <a href={topicUrl(topic)} className="europe-topic" key={topic}>
                <span aria-hidden="true">0{i + 1}</span>
                <Icon aria-hidden="true" />
                <span>{europe.topics[i]}</span>
                <ArrowUpRight className="rtl:-rotate-90" aria-hidden="true" />
              </a>
            );
          })}
          {cities.length > 0 && (
            <div className="europe-cities">
              {cities.map((city) => (
                <a key={city.slug} href={"/sehir-rehberleri/" + city.slug}>
                  {city.city}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
