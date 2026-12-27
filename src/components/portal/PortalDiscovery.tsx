import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { loadInstitutionPrograms } from "@/lib/institution-programs-browser";
import {
  lookupProgrammeFile,
  useProgrammeIndex,
  programmeCredits,
  programmeNotice,
  useProgrammeDirectory,
} from "@/lib/programme-directory";
import { advertiserCopy } from "./advertiser-copy";
import {
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  Compass,
  Building2,
  ChevronRight,
  ExternalLink,
  MapPin,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePortalCatalogCopy } from "@/components/portal/portal-catalog-copy";
import {
  formatPortalDiscoveryCopy,
  usePortalDiscoveryCopy,
  type PortalDiscoveryCopy,
} from "@/components/portal/portal-discovery-copy";
import { getCountries } from "@/data/portal";
import { portalCountryGroups, portalCountryIntent } from "./portal-country-intent";
import { discoveryLabels } from "./discovery-labels";
import { europeCopy } from "@/components/presentation/europe-copy";
import { europeBlogPath, isEuropeBlogLocale } from "@/lib/europe-blog";
import "./discovery-studio.css";
import { getVerifiedPrograms } from "@/data/verified-education-catalog";
import {
  type CatalogInstitution,
  mergeVerifiedCatalogPrograms,
  sameCatalogText,
  getStarterCatalogCities,
  getStarterCatalogInstitutions,
  matchesCatalogCity,
  mergeCatalogCities,
  mergeCatalogInstitutions,
  searchGlobalCitiesClient,
  searchAllCityInstitutions,
} from "@/lib/global-catalog-browser";

export {
  PortalCatalogFields,
  type PortalCatalogValue,
} from "@/components/portal/PortalCatalogFields";

export type PortalDiscoverySelection = {
  countryCode: string;
  city: string;
  institutionId: string;
  institutionName: string;
  programName: string;
  latitude: number | null;
  longitude: number | null;
  level: "world" | "country" | "city" | "institution";
  coordinatePrecision?: "city" | "institution";
};

type DiscoveryProps = {
  onSelectionChange?: (selection: PortalDiscoverySelection) => void;
  viewMode?: "grid" | "list";
  resetKey?: number;
};

const OTHER = "__other__";

const isStaticHost = import.meta.env.VITE_STATIC_HOST === "true";

export function PortalDiscovery({
  onSelectionChange,
  viewMode = "grid",
  resetKey = 0,
}: DiscoveryProps = {}) {
  const { i18n } = useTranslation();
  const discoveryCopy = usePortalDiscoveryCopy();
  const d = (key: keyof PortalDiscoveryCopy, values?: Record<string, string | number>) =>
    formatPortalDiscoveryCopy(discoveryCopy, key, values);
  const catalogCopy = usePortalCatalogCopy();
  const locale = i18n.resolvedLanguage || i18n.language || "tr";
  const countries = useMemo(() => getCountries(locale), [locale]);
  const groups = useMemo(() => portalCountryGroups(countries), [countries]);
  const labels = discoveryLabels(locale);
  const guideCopy = europeCopy(locale);
  const library = europeBlogPath(isEuropeBlogLocale(locale) ? locale : "en");
  const other = advertiserCopy(locale).categories.at(-1)!;
  const [countryCode, setCountryCode] = useState("");
  const [cityChoice, setCityChoice] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [manualInstitution, setManualInstitution] = useState(false);
  const [customInstitution, setCustomInstitution] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState<CatalogInstitution | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [customProgram, setCustomProgram] = useState("");
  const selectedCity = cityChoice === OTHER ? customCity.trim() : cityChoice;
  const catalogueIndex = useProgrammeIndex(!!selectedCity);
  const institutionName = manualInstitution
    ? customInstitution.trim()
    : (selectedInstitution?.name ?? "");
  const lastReportedSelection = useRef("");
  const starterCities = useMemo(() => getStarterCatalogCities(countryCode), [countryCode]);
  const starterInstitutions = useMemo(
    () =>
      cityChoice && cityChoice !== OTHER
        ? getStarterCatalogInstitutions(countryCode, cityChoice, "")
        : [],
    [countryCode, cityChoice],
  );
  const starterPrograms = useMemo(
    () => (selectedInstitution ? getVerifiedPrograms(selectedInstitution) : []),
    [selectedInstitution],
  );

  useEffect(() => {
    // Apply a validated entry link only after hydration. A normal visit and a manual
    // reset keep the country blank and do not request a city catalogue.
    setCountryCode(portalCountryIntent(window.location, resetKey));
    setCityChoice("");
    setCustomCity("");
    setManualInstitution(false);
    setCustomInstitution("");
    setSelectedInstitution(null);
    setCustomProgram("");
    setSelectedProgramId("");
  }, [resetKey]);

  const citiesQuery = useQuery({
    queryKey: ["global-geographic-cities", countryCode],
    queryFn: () => searchGlobalCitiesClient({ countryCode }),
    enabled: countryCode.length === 2,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 10 * 60_000,
  });
  const institutionsQuery = useQuery({
    queryKey: ["all-city-institutions", countryCode, cityChoice],
    queryFn: () => searchAllCityInstitutions({ countryCode, city: cityChoice }),
    enabled: Boolean(countryCode && cityChoice && cityChoice !== OTHER),
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 600_000,
  });
  const programsQuery = useQuery({
    queryKey: ["full-institution-programs", countryCode, selectedInstitution?.id],
    queryFn: () =>
      selectedInstitution
        ? loadInstitutionPrograms(selectedInstitution, countryCode)
        : Promise.resolve([]),
    enabled: Boolean(selectedInstitution),
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 600_000,
  });
  const cityOptions = useMemo(
    () =>
      mergeCatalogCities(citiesQuery.data, starterCities).cities.sort((a, b) =>
        a.name.localeCompare(b.name, locale),
      ),
    [citiesQuery.data, starterCities, locale],
  );
  const institutionOptions = useMemo(
    () =>
      mergeCatalogInstitutions(
        institutionsQuery.data?.institutions || [],
        starterInstitutions,
      ).sort((a, b) => a.name.localeCompare(b.name, locale)),
    [institutionsQuery.data?.institutions, starterInstitutions, locale],
  );
  const directory = useProgrammeDirectory(selectedInstitution?.id || "", countryCode);
  const loadingPrograms = programsQuery.isFetching || directory.isFetching;
  const programs = useMemo(
    () =>
      mergeVerifiedCatalogPrograms(
        starterPrograms,
        programsQuery.data || [],
        directory.data || [],
      ).sort((a, b) => a.program_name.localeCompare(b.program_name, locale)),
    [starterPrograms, programsQuery.data, directory.data, locale],
  );
  const selectedProgram = programs.find((program) => program.id === selectedProgramId) || null;
  const programName =
    selectedProgramId === OTHER ? customProgram.trim() : (selectedProgram?.program_name ?? "");
  const cityRecord =
    cityChoice === OTHER
      ? undefined
      : (cityOptions.find((city) => city.name === selectedCity) ??
        cityOptions.find((city) => matchesCatalogCity(city, selectedCity)));
  // A representative institution point provides a real, approximate city view.
  // It is not presented as a geocoded department, campus entrance or city centre.
  const cityPoint = institutionOptions.find(
    (institution) =>
      sameCatalogText(institution.city, selectedCity) &&
      institution.latitude !== null &&
      institution.longitude !== null,
  );
  const selection = useMemo<PortalDiscoverySelection>(
    () => ({
      countryCode,
      city: selectedCity,
      institutionId: selectedInstitution?.id || "",
      institutionName,
      programName,
      latitude:
        selectedInstitution?.latitude ?? cityRecord?.latitude ?? cityPoint?.latitude ?? null,
      longitude:
        selectedInstitution?.longitude ?? cityRecord?.longitude ?? cityPoint?.longitude ?? null,
      coordinatePrecision:
        selectedInstitution?.latitude != null && selectedInstitution.longitude != null
          ? selectedInstitution.coordinatePrecision || "city"
          : selectedCity
            ? "city"
            : undefined,
      level: selectedInstitution
        ? "institution"
        : selectedCity
          ? "city"
          : countryCode
            ? "country"
            : "world",
    }),
    [
      countryCode,
      selectedCity,
      selectedInstitution,
      institutionName,
      programName,
      cityRecord,
      cityPoint,
    ],
  );

  useEffect(() => {
    const value = JSON.stringify(selection);
    if (value !== lastReportedSelection.current) {
      lastReportedSelection.current = value;
      onSelectionChange?.(selection);
    }
  }, [onSelectionChange, selection]);

  const chooseInstitution = (id: string) => {
    setManualInstitution(id === OTHER);
    setCustomInstitution("");
    setSelectedInstitution(institutionOptions.find((v) => v.id === id) ?? null);
    setSelectedProgramId("");
    setCustomProgram("");
  };
  const chooseCity = (value: string) => {
    setCityChoice(value);
    setCustomCity("");
    chooseInstitution("");
  };
  const chooseCountry = (value: string) => {
    setCountryCode(value);
    chooseCity("");
  };
  const selectionQuery = institutionName
    ? "?" +
      new URLSearchParams({
        country: countryCode,
        ...(selectedInstitution ? { institution: selectedInstitution.id } : {}),
        institutionName,
        city: selectedCity,
        ...(programName ? { program: programName } : {}),
      }).toString()
    : "";
  const panelHref = "/portal/panel" + selectionQuery;
  const workspaceHref = "/portal/workspace" + selectionQuery;
  const inspectHref = isStaticHost ? workspaceHref : panelHref;
  const countryName =
    countryCode === "XK"
      ? labels.kosovo
      : countries.find((country) => country.code === countryCode)?.name || "";

  const noCities =
    !!countryCode && citiesQuery.isSuccess && !citiesQuery.isFetching && !cityOptions.length;
  const noInstitutions =
    !!selectedCity &&
    !selectedInstitution &&
    institutionsQuery.isSuccess &&
    !institutionsQuery.isFetching &&
    !institutionOptions.length;
  const partialCities =
    !!countryCode && cityOptions.length > 0 && (citiesQuery.data?.partial || citiesQuery.isError);
  const partialInstitutions =
    !!selectedCity &&
    institutionOptions.length > 0 &&
    (institutionsQuery.data?.partial || institutionsQuery.isError);

  const guides = [
    ...groups.europe,
    ...groups.guidesOnly.map(({ code, name }) => ({
      code,
      name: code === "XK" ? labels.kosovo : name,
    })),
  ];
  const guideCountry = guides.find(({ code }) => code === countryCode);
  const step = institutionName ? 4 : selectedCity ? 3 : countryCode ? 2 : 1;
  const stepLabel = (number: number, label: string) => {
    const complete = number < step || (number === 4 && !!programName);
    return (
      <span
        className="discovery-label"
        data-state={complete ? "complete" : number === step ? "current" : "waiting"}
      >
        <span aria-hidden="true">{complete ? <Check size={15} /> : number}</span>
        {label}
      </span>
    );
  };

  return (
    <div className="discovery-studio">
      <fieldset className="discovery-fields">
        <legend className="sr-only">
          {d("title")} · {d("steps")}
        </legend>
        <label htmlFor="portal-country">
          {stepLabel(1, d("country"))}
          <select
            id="portal-country"
            value={countryCode}
            onChange={(event) => chooseCountry(event.target.value)}
            className="discovery-control"
          >
            <option value="">{d("countryPlaceholder")}</option>
            <optgroup label={labels.europe}>
              {guides.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </optgroup>
            <optgroup label={labels.other}>
              {groups.other.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label htmlFor="portal-city">
          {stepLabel(2, d("city"))}
          <select
            id="portal-city"
            className="discovery-control"
            disabled={!countryCode}
            aria-busy={citiesQuery.isFetching}
            value={cityChoice}
            onChange={(e) => chooseCity(e.target.value)}
          >
            <option value="">
              {!countryCode
                ? d("cityBefore")
                : citiesQuery.isFetching
                  ? d("cityLoading")
                  : d("city")}
            </option>
            {cityOptions.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
                {city.institutionCount
                  ? " · " + d("institutionCount", { count: city.institutionCount })
                  : ""}
              </option>
            ))}
            <option value={OTHER}>{other}</option>
          </select>
        </label>
        {cityChoice === OTHER && (
          <label>
            {d("city")} · {other}
            <input
              type="text"
              className="discovery-control"
              maxLength={100}
              value={customCity}
              onChange={(e) => {
                setCustomCity(e.target.value);
                chooseInstitution("");
              }}
            />
          </label>
        )}
        <label htmlFor="portal-institution">
          {stepLabel(3, d("institution"))}
          <select
            className="discovery-control"
            id="portal-institution"
            disabled={!selectedCity}
            aria-busy={institutionsQuery.isFetching}
            value={manualInstitution ? OTHER : (selectedInstitution?.id ?? "")}
            onChange={(e) => chooseInstitution(e.target.value)}
          >
            <option value="">
              {!selectedCity
                ? d("institutionBefore")
                : institutionsQuery.isFetching
                  ? d("institutionLoading")
                  : d("institution")}
            </option>
            {institutionOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {lookupProgrammeFile(item.id, countryCode, catalogueIndex.data)
                  ? " · " + d("program") + " ✓"
                  : ""}
              </option>
            ))}
            <option value={OTHER}>{other}</option>
          </select>
        </label>
        {manualInstitution && (
          <label>
            {d("institution")} · {other}
            <input
              type="text"
              className="discovery-control"
              maxLength={200}
              value={customInstitution}
              onChange={(e) => {
                setCustomInstitution(e.target.value);
                setSelectedProgramId("");
                setCustomProgram("");
              }}
            />
          </label>
        )}
        <label htmlFor="portal-program">
          {stepLabel(4, d("program"))}
          <select
            id="portal-program"
            value={selectedProgramId}
            onChange={(event) => {
              setSelectedProgramId(event.target.value);
              setCustomProgram("");
            }}
            disabled={!institutionName}
            aria-busy={loadingPrograms}
            className="discovery-control"
          >
            <option value="">
              {!institutionName
                ? d("programBefore")
                : loadingPrograms && !programs.length
                  ? d("programLoading")
                  : programs.length
                    ? d("programPlaceholder")
                    : d("programPending")}
            </option>
            {programs.map((program) => (
              <option key={program.id} value={program.id}>
                {program.program_name}
                {program.degree_level ? " · " + program.degree_level : ""}
                {program.language ? " · " + program.language : ""}
                {program.directorySource ? " · " + program.directorySource : ""}
              </option>
            ))}
            <option value={OTHER}>{other}</option>
          </select>
        </label>
        {selectedProgramId === OTHER && (
          <label>
            {d("program")} · {other}
            <input
              className="discovery-control"
              maxLength={180}
              value={customProgram}
              onChange={(e) => setCustomProgram(e.target.value)}
            />
          </label>
        )}
      </fieldset>
      {!!directory.data?.length && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground" role="status">
          {programmeNotice(locale)}{" "}
          <a
            className="font-semibold text-teal underline"
            href={programmeCredits}
            target="_blank"
            rel="noopener noreferrer"
          >
            SOURCES.txt
          </a>
        </p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">{labels.hint}</p>

      {starterCities.cities.length > 0 && !cityChoice && (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={d("city")}>
          <span className="me-1 text-xs font-medium text-muted-foreground">{d("city")}:</span>
          {starterCities.cities.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => chooseCity(city.name)}
              className="discovery-city"
            >
              {city.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="discovery-status" role="status" aria-live="polite">
          {citiesQuery.isError && !cityOptions.length
            ? d("cityError")
            : citiesQuery.isFetching && !cityOptions.length
              ? d("cityPreparing")
              : noCities
                ? labels.noCities
                : countryCode
                  ? d("citySuggestions", { count: cityOptions.length })
                  : d("description")}
          {selectedCity && cityChoice !== OTHER && (
            <span className="ms-2">
              {institutionsQuery.isError && !institutionOptions.length
                ? d("institutionError")
                : institutionsQuery.isFetching && !institutionOptions.length
                  ? d("institutionsLoading", { city: selectedCity })
                  : noInstitutions
                    ? labels.noInstitutions
                    : d("institutionMatches", {
                        count: Math.max(
                          institutionsQuery.data?.total || 0,
                          institutionOptions.length,
                        ),
                      })}
            </span>
          )}
          {(partialCities || partialInstitutions || programsQuery.isError || directory.isError) && (
            <span className="mt-1 block font-medium">{labels.partial}</span>
          )}
          {guideCountry &&
            (noCities || noInstitutions || citiesQuery.isError || institutionsQuery.isError) && (
              <a
                className="mt-1 block font-semibold underline underline-offset-4"
                href={library + "?country=" + guideCountry.code}
              >
                <bdi>{guideCountry.name}</bdi> · {guideCopy.view}
              </a>
            )}
        </p>
        {institutionName && (
          <Button asChild className="rounded-xl bg-navy text-white hover:bg-navy/90">
            <a href={inspectHref}>
              <Search className="me-2 h-4 w-4" />
              {d("inspect")}
            </a>
          </Button>
        )}
      </div>

      {selectedInstitution && programs.length > 0 && (
        <p className="mt-4 font-medium text-sm text-navy">
          <bdi>{selectedInstitution.name}</bdi> · {d("program")} ({programs.length})
        </p>
      )}
      {selectedInstitution?.homepageUrl && programs.length > 0 && (
        <a
          className="mt-2 me-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal underline underline-offset-4"
          href={selectedInstitution.homepageUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
        >
          {d("officialSite")}
          <ExternalLink size={15} aria-hidden="true" />
        </a>
      )}
      {selectedProgram?.official_url && (
        <a
          href={selectedProgram.official_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          {selectedProgram.directorySource || catalogCopy.officialCatalog} ·{" "}
          {selectedProgram.program_name}
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>
      )}

      {selectedInstitution &&
        !programs.length &&
        !loadingPrograms &&
        (programsQuery.isError || programsQuery.isSuccess) && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
            <p className="font-semibold text-navy">
              {programsQuery.isError || directory.isError
                ? d("programCatalogPending")
                : d("noPrograms", { institution: selectedInstitution.name })}
            </p>
            <p className="mt-2 text-muted-foreground">{catalogCopy.programsOnly}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5">
              {selectedInstitution.homepageUrl && (
                <a
                  href={selectedInstitution.homepageUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  {d("officialSite")}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <a
                href={isStaticHost ? workspaceHref : "/auth?next=" + encodeURIComponent(panelHref)}
                className="inline-flex min-h-11 items-center font-semibold text-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                {isStaticHost ? d("inspect") : catalogCopy.requestCatalog}
                <ChevronRight className="ms-1 h-4 w-4 rtl:rotate-180" />
              </a>
            </div>
          </div>
        )}

      {selectedCity &&
        institutionOptions.length > 0 &&
        !selectedInstitution &&
        !manualInstitution && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="font-semibold text-navy">
                {countryName} · {selectedCity}
              </p>
              <span className="text-muted-foreground">
                {d("institutionsShown", { count: institutionOptions.length })}
              </span>
            </div>
            <div
              className={
                "grid max-h-[420px] gap-3 overflow-y-auto pe-1 " +
                (viewMode === "list" ? "grid-cols-1" : "md:grid-cols-2")
              }
            >
              {institutionOptions.map((institution) => (
                <article key={institution.id} className="discovery-result">
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border bg-white text-teal">
                    {institution.logoUrl ? (
                      <img
                        src={institution.logoUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-snug text-navy">{institution.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {[institution.city, institution.region, institution.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4">
                      <button
                        type="button"
                        onClick={() => chooseInstitution(institution.id)}
                        className="min-h-10 text-sm font-semibold text-teal underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                      >
                        {d("selectInstitution")}
                      </button>
                      {institution.homepageUrl && (
                        <a
                          href={institution.homepageUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="inline-flex min-h-10 items-center gap-1 text-xs text-muted-foreground hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                        >
                          {d("officialSite")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

      {(citiesQuery.isError ||
        institutionsQuery.isError ||
        programsQuery.isError ||
        directory.isError) && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => {
            if (citiesQuery.isError) void citiesQuery.refetch();
            else if (institutionsQuery.isError) void institutionsQuery.refetch();
            else {
              if (directory.isError) void directory.refetch();
              if (programsQuery.isError) void programsQuery.refetch();
            }
          }}
        >
          {d("retry")}
        </Button>
      )}
      <div className="discovery-guides">
        <details>
          <summary>
            <Compass aria-hidden="true" />
            <span>
              {labels.europe} · {guides.length} {guideCopy.regions}
            </span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <nav aria-label={guideCopy.view}>
            {guides.map(({ code, name }) => (
              <a key={code} href={library + "?country=" + code}>
                {name}
              </a>
            ))}
          </nav>
        </details>
        <a href={guideCountry ? library + "?country=" + guideCountry.code : library}>
          {guideCountry && <bdi>{guideCountry.name} · </bdi>}
          {guideCopy.view}
          <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{d("coverageNote")}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        <a
          className="underline"
          href="https://openalex.org/"
          rel="noopener noreferrer"
          target="_blank"
        >
          OpenAlex
        </a>{" "}
        ·{" "}
        <a
          className="underline"
          href="https://www.geonames.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          GeoNames
        </a>{" "}
        (
        <a
          className="underline"
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0
        </a>
        ) ·{" "}
        <a href="/catalog/europe/SOURCES.txt" className="underline">
          SOURCES.txt
        </a>
      </p>
      <p className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-relaxed text-muted-foreground">
        <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
        {d("dataNote")}
      </p>
    </div>
  );
}
