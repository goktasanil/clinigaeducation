import { useState, useEffect } from "react";
import { EuropePortalHero, type Audience } from "@/components/portal/EuropePortalHero";
import { AdvertiserStudio } from "@/components/portal/AdvertiserStudio";
import { canonicalPageUrl } from "@/lib/site-url";
import { createFileRoute } from "@tanstack/react-router";

import { PortalWorldExplorer } from "@/components/portal/PortalWorldExplorer";
import { PortalQuestionCenter } from "@/components/portal/PortalQuestionCenter";
import {
  StaticPortalCommerceNotice,
  StaticPortalPricing,
} from "@/components/portal/PortalStaticFallback";

const portalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "CliniGA Avrupa Öğrenci ve Reklam Portalı",
      url: canonicalPageUrl("/portal"),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description:
        "Avrupa’da üniversite ve program arama, öğrenci ilanları, başvuru takibi ve öğrencilere yönelik reklam planlama araçları.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "CliniGA Education",
          item: "https://www.clinigaeducation.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Öğrenci Portalı",
          item: canonicalPageUrl("/portal"),
        },
      ],
    },
  ],
};

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [
      {
        title: "Avrupa Öğrenci ve Reklam Portalı | CliniGA Education",
      },
      {
        name: "description",
        content:
          "Avrupa’da şehir, üniversite ve program ara. Öğrenci ilanlarını incele veya markan için ülkeye ve şehre göre bir reklam kampanyası planla.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "CliniGA Avrupa Öğrenci ve Reklam Portalı" },
      {
        property: "og:description",
        content:
          "Avrupa’da üniversiteleri keşfet, öğrenci ilanlarını incele veya öğrencilere yönelik reklam kampanyanı hazırla.",
      },
      { property: "og:url", content: canonicalPageUrl("/portal") },
      {
        property: "og:image",
        content: "https://www.clinigaeducation.com/og-cover.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "canonical",
        href: canonicalPageUrl("/portal"),
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(portalJsonLd),
      },
    ],
  }),
  component: PortalPage,
});

function PortalPage() {
  const [audience, setAudience] = useState<Audience>("student");
  const [plansFor, setPlansFor] = useState<Audience>("student");
  function choose(role: Audience) {
    setAudience(role);
    setPlansFor(role);
  }
  useEffect(() => {
    // A campaign link should also open the right plan selector.
    if (window.location.hash !== "#reklam") return;
    choose("advertiser");
    const id = requestAnimationFrame(() =>
      document.getElementById("reklam")?.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    return () => cancelAnimationFrame(id);
  }, []);
  // Preserve searches, form drafts and filters when switching audiences.
  const discovery = <PortalWorldExplorer key="search" />;
  const studio = <AdvertiserStudio key="studio" onPlans={() => setPlansFor("advertiser")} />;
  const plans = (
    <div key="plans" className="container-prose portal-memberships">
      <StaticPortalPricing audience={plansFor} onAudienceChange={setPlansFor} />
      <StaticPortalCommerceNotice />
    </div>
  );
  return (
    <div className="europe-portal">
      <EuropePortalHero audience={audience} onChange={choose} />
      {audience === "student" ? [discovery, studio, plans] : [studio, plans, discovery]}
      <div className="container-prose">
        <PortalQuestionCenter />
      </div>
    </div>
  );
}
