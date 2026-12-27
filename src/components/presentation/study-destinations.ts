import { createContext, useContext } from "react";
import { useTranslation } from "react-i18next";
import catalog from "@/data/europe-blog/generated/catalog.json";
import { EUROPE_GUIDE_TOPICS, type EuropeGuideTopic } from "@/data/europe-blog/types";
import { europeBlogPath, isEuropeBlogLocale } from "@/lib/europe-blog";
import { europeCopy } from "./europe-copy";

// Keep the original catalog position for the WebGL beacon. Sorting labels in
// another locale must never point the globe to a different country.
export const STUDY_DESTINATIONS = catalog.map(({ code, slug, name }, index) => ({
  code,
  slug,
  name,
  index: index + 1,
}));
export const guideCount = STUDY_DESTINATIONS.length * EUROPE_GUIDE_TOPICS.length;

type AtlasContext = { selected: number; select: (value: number) => void };
export const AtlasContext = createContext<AtlasContext>({ selected: 0, select: () => {} });

export function useStudyDestination() {
  const { selected, select } = useContext(AtlasContext);
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || "tr";
  const europe = europeCopy(language);
  const blogLanguage = isEuropeBlogLocale(language) ? language : "en";
  const names = new Intl.DisplayNames([language, "en"], { type: "region", fallback: "none" });
  const options = STUDY_DESTINATIONS.map((item) => ({
    ...item,
    label: names.of(item.code) || item.name,
  })).sort((a, b) => a.label.localeCompare(b.label, language));
  const destination = options.find((item) => item.index === selected);
  const library = europeBlogPath(blogLanguage);
  return {
    selected,
    select,
    options,
    europe,
    destination,
    countryName: destination?.label ?? europe.all,
    guideUrl: destination ? library + "?country=" + destination.code : library,
    portalUrl:
      destination && destination.code !== "XK"
        ? "/portal?country=" + destination.code + "#kesfet"
        : "/portal",
    topicUrl: (topic: EuropeGuideTopic) =>
      destination
        ? europeBlogPath(blogLanguage, destination.slug + "-" + topic)
        : library + "?topic=" + topic,
  };
}
