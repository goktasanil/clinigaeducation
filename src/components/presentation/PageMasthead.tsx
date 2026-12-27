import type { ReactNode } from "react";
import {
  Compass,
  FileCheck2,
  Mail,
  Layers3,
  MapPinned,
  ClipboardCheck,
  ArrowDownRight,
  Plane,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { SERVICES } from "@/data/services";
import { JournalPhotoCredit } from "@/components/blog/JournalPhotoCredit";
import photos from "./page-photos.json";

type Kind =
  | "services"
  | "packages"
  | "about"
  | "contact"
  | "process"
  | "service"
  | "cities"
  | "portal"
  | "city"
  | "legal"
  | "editorial"
  | "quiz";
const PHOTOS: Partial<Record<Kind, keyof typeof photos>> = {
  services: "netherlands-study",
  about: "germany-admission",
  process: "austria-study",
  cities: "switzerland-study",
};
const LOCATIONS = {
  "netherlands-study": "TU Delft",
  "germany-admission": "Universität Heidelberg",
  "austria-study": "TU Wien",
  "switzerland-study": "ETH Zürich",
};
const TARGETS: Partial<Record<Kind, string>> = {
  services: "service-directory",
  packages: "packages-catalog",
  process: "education-journey",
  contact: "randevu",
  portal: "kesfet",
};

// The circles intersect in 3D. ScrollCraft supplies a continuous position for
// the rotation, so the scene does not need its own frame loop or GPU context.
function Armillary() {
  return (
    <div className="campus-inner-sphere" aria-hidden="true">
      <div className="campus-inner-meridians">
        {[0, 30, 60, 90, 120, 150].map((angle) => (
          <i key={angle} style={{ transform: `rotateY(${angle}deg)` }} />
        ))}
        {[-60, -30, 0, 30, 60].map((latitude) => {
          const radians = (latitude * Math.PI) / 180;
          return (
            <i
              key={`lat-${latitude}`}
              style={{
                transform: `translateY(${(50 * Math.sin(radians)).toFixed(3)}%) rotateX(90deg) scale(${Math.cos(radians).toFixed(3)})`,
              }}
            />
          );
        })}
      </div>
      <div className="campus-inner-orbit">
        <Plane fill="currentColor" strokeWidth={1} />
      </div>
    </div>
  );
}

export function PageMasthead({
  kind,
  topic,
  children,
}: {
  kind: Kind;
  topic?: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const photo = PHOTOS[kind] ? photos[PHOTOS[kind]!] : undefined;
  const location = PHOTOS[kind] ? LOCATIONS[PHOTOS[kind]!] : "";
  const Icon =
    kind === "contact"
      ? Mail
      : kind === "packages"
        ? Layers3
        : kind === "city"
          ? MapPinned
          : kind === "quiz"
            ? ClipboardCheck
            : SERVICES.find((service) => service.slug === topic)?.icon || FileCheck2;
  return (
    <section
      className={`page-masthead masthead-${kind}`}
      data-sc-act="flow"
      lang={kind === "legal" ? "tr" : undefined}
      dir={kind === "legal" ? "ltr" : undefined}
    >
      <div className="page-masthead-orbit" data-sc-parallax="-0.2" aria-hidden="true" />
      <div className="container-prose page-masthead-layout">
        <div className="page-masthead-copy">
          {children}
          {TARGETS[kind] && (
            <a className="page-masthead-link" href={`#${TARGETS[kind]}`}>
              {t("cta.learnMore")}
              <ArrowDownRight aria-hidden="true" />
            </a>
          )}
        </div>
        {kind !== "legal" && kind !== "editorial" && (
          <div className="page-masthead-art">
            {kind === "portal" ? (
              <Armillary />
            ) : photo ? (
              <figure className="campus-inner-photograph">
                <div className="campus-inner-stack">
                  <div className="campus-inner-sleeve" aria-hidden="true" />
                  <div className="campus-inner-photo">
                    <img
                      src={`${import.meta.env.BASE_URL}${photo.url.slice(1)}`}
                      alt=""
                      width={photo.width}
                      height={photo.height}
                      fetchPriority="high"
                    />
                  </div>
                  <p className="campus-inner-ticket">
                    <Plane aria-hidden="true" />
                    {location}
                  </p>
                </div>
                <JournalPhotoCredit photo={photo} />
              </figure>
            ) : (
              <div className="campus-inner-stack campus-inner-folio" aria-hidden="true">
                <div className="campus-inner-sleeve" />
                <div className="campus-inner-cover">
                  <span>
                    CliniGA <em>Education</em>
                  </span>
                  <Armillary />
                  <Compass strokeWidth={1} />
                </div>
                <div className="campus-inner-ticket">
                  <Icon />
                  <svg viewBox="0 0 142 46" fill="none" className="campus-inner-route">
                    <path
                      d="M6 39C38 38 47 3 75 7S107 39 136 12"
                      stroke="currentColor"
                      strokeDasharray="4 3"
                    />
                    <circle cx="6" cy="39" r="3" fill="currentColor" />
                    <circle cx="136" cy="12" r="3" fill="currentColor" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
