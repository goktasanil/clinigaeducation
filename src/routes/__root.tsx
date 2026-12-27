import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { useTranslation } from "react-i18next";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { restoreSavedLanguage, setLanguage } from "../i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/sonner";
import { AuditIdNotice } from "@/components/AuditIdNotice";
import { AccountCacheBoundary } from "@/components/AccountCacheBoundary";
import { AdSenseLoader } from "@/components/AdSenseLoader";
import { CookieConsent } from "@/components/CookieConsent";
import { MobileConversionBar } from "@/components/layout/MobileConversionBar";
import { GOOGLE_SITE_VERIFICATION_TOKENS } from "@/lib/site-verification";
import { SITE } from "@/data/site";
import { europeBlogLocaleForPath } from "@/lib/europe-blog";
import { RouteExperience } from "@/components/presentation/PageExperience";
import { baselineCspMeta, STATIC_FRAME_GUARD } from "@/lib/csp";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-navy">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">
          Sayfa bulunamadı
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Aradığınız sayfa taşınmış veya silinmiş olabilir.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-navy px-4 py-2 text-sm font-medium text-navy-foreground transition-colors hover:bg-navy/90"
          >
            Anasayfaya Dön
          </Link>
        </div>
        <AuditIdNotice />
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
          Bu sayfa yüklenemedi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bir aksaklık oluştu. Tekrar deneyebilir ya da anasayfaya dönebilirsiniz.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-navy px-4 py-2 text-sm font-medium text-navy-foreground transition-colors hover:bg-navy/90"
          >
            Tekrar Dene
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Anasayfa
          </a>
        </div>
        <AuditIdNotice />
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "CliniGA Education" },
      { name: "robots", content: "index, follow" },
      { name: "referrer", content: "strict-origin-when-cross-origin" },
      // nosniff and Permissions-Policy require HTTP response headers; a meta
      // http-equiv with those names is ignored by browsers.
      baselineCspMeta(),
      { property: "og:site_name", content: "CliniGA Education" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#12243a" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "apple-touch-icon", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "stylesheet", href: appCss },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
        href: import.meta.env.BASE_URL + "fonts/inter-latin-wght-normal.woff2",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
        href: import.meta.env.BASE_URL + "fonts/inter-latin-ext-wght-normal.woff2",
      },
      { rel: "dns-prefetch", href: "https://static.wixstatic.com" },
      { rel: "preconnect", href: "https://static.wixstatic.com", crossOrigin: "anonymous" },
    ],

    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://www.clinigaeducation.com/#organization",
              name: SITE.brand,
              alternateName: ["CliniGAEducation", "CliniGA Eğitim"],
              url: "https://www.clinigaeducation.com/",
              logo: "https://www.clinigaeducation.com/favicon-192.png",
              email: SITE.email,
              telephone: SITE.phone,
              description:
                "Yurt dışı eğitim, vize, master, doktora ve tez danışmanlığı; istatistik analizi hizmetleri.",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: SITE.email,
                telephone: SITE.phone,
              },
              knowsAbout: [
                "Yurt Dışı Eğitim Danışmanlığı",
                "Vize Danışmanlığı",
                "Tez Danışmanlığı",
                "İstatistik Analizi",
                "Akademik Yazım Rehberliği",
              ],
            },
            {
              "@type": "WebSite",
              "@id": "https://www.clinigaeducation.com/#website",
              url: "https://www.clinigaeducation.com/",
              name: SITE.brand,
              alternateName: ["CliniGAEducation", "CliniGA Eğitim"],
              inLanguage: ["tr", "en", "de", "fr", "it", "es", "hi", "ar", "ru", "zh"],
              publisher: { "@id": "https://www.clinigaeducation.com/#organization" },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const blogLanguage = europeBlogLocaleForPath(pathname);
  const skipLabels = {
    tr: "Ana içeriğe geç",
    en: "Skip to content",
    de: "Zum Inhalt",
    fr: "Aller au contenu",
    es: "Saltar al contenido",
    it: "Vai al contenuto",
    hi: "मुख्य सामग्री पर जाएँ",
    ar: "انتقل إلى المحتوى",
    ru: "Перейти к содержимому",
    zh: "跳至正文",
  };
  return (
    <html lang={blogLanguage ?? "tr"} dir={blogLanguage === "ar" ? "rtl" : "ltr"}>
      <head>
        {GOOGLE_SITE_VERIFICATION_TOKENS.map((content) => (
          <meta key={content} name="google-site-verification" content={content} />
        ))}
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: STATIC_FRAME_GUARD }} />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-navy focus:px-4 focus:py-2 focus:text-navy-foreground"
        >
          {skipLabels[blogLanguage ?? "tr"]}
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const scriptFonts: Record<string, string> = {
  ar: "Tajawal:wght@400;500;700",
  hi: "Noto+Sans+Devanagari:wght@400;500;600;700",
  zh: "Noto+Sans+SC:wght@400;500;600;700",
};
function ScriptFont({ locale }: { locale?: string }) {
  const { i18n } = useTranslation();
  const family = scriptFonts[locale || i18n.language];
  return family ? (
    <link
      rel="stylesheet"
      href={"https://fonts.googleapis.com/css2?family=" + family + "&display=swap"}
    />
  ) : null;
}
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const nativeBlogLanguage = europeBlogLocaleForPath(pathname);
  const isNativeBlog = Boolean(nativeBlogLanguage);
  useEffect(() => {
    if (nativeBlogLanguage && nativeBlogLanguage !== "hi") void setLanguage(nativeBlogLanguage);
    else if (!nativeBlogLanguage) void restoreSavedLanguage();
  }, [nativeBlogLanguage]);
  const isPortal = useRouterState({
    select: (state) =>
      state.location.pathname === "/portal" || state.location.pathname === "/portal/",
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ScriptFont locale={nativeBlogLanguage ?? undefined} />
      <AccountCacheBoundary />
      <AdSenseLoader />
      {isNativeBlog ? (
        <main id="main-content">
          <RouteExperience pathname={pathname}>
            <Outlet />
          </RouteExperience>
        </main>
      ) : (
        <>
          <div className={"flex min-h-screen flex-col " + (isPortal ? "" : "pb-20 md:pb-0")}>
            <Header />
            <main id="main-content" className="flex-1">
              <RouteExperience pathname={pathname}>
                <Outlet />
              </RouteExperience>
            </main>
            <Footer />

            <CookieConsent />
            <Toaster position="top-right" richColors />
            {!isPortal && <MobileConversionBar />}
          </div>
        </>
      )}
    </QueryClientProvider>
  );
}
