import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Mail, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/data/site";
import { useStudyDestination } from "@/components/presentation/study-destinations";
import {
  getStarterCatalogCities,
  mergeCatalogCities,
  searchGlobalCitiesClient,
} from "@/lib/global-catalog-browser";
import { advertiserCopy, advertiserDraft } from "./advertiser-copy";
import { usePortalMarketplaceCopy, type MarketplaceKind } from "./portal-marketplace-copy";
import { usePortalPaymentsCopy } from "./portal-payments-copy";

type Choice = { value: string; label: string };
const manual = "__other__";

function ListingChoice({
  name,
  title,
  other,
  options,
  selection,
  change,
  disabled = false,
}: {
  name: string;
  title: string;
  other: string;
  options: Choice[];
  selection: string;
  change: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <label>
        {title}
        <select
          name={name}
          required
          disabled={disabled}
          value={selection}
          onChange={(event) => change(event.currentTarget.value)}
        >
          <option disabled value="">
            {title}
          </option>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option value={manual}>{other}</option>
        </select>
      </label>
      {selection === manual && (
        <label>
          {title} · {other}
          <input name={name + "-other"} required pattern=".*\S.*" maxLength={64} dir="auto" />
        </label>
      )}
    </div>
  );
}

export function StudentListingDraft({
  category,
  countryCode,
  city,
}: {
  category: MarketplaceKind | "all";
  countryCode: string;
  city: string;
}) {
  const { copy, locale } = usePortalMarketplaceCopy();
  const { copy: pricing } = usePortalPaymentsCopy();
  const text = advertiserCopy(locale);
  const other = text.categories[text.categories.length - 1];
  const { options } = useStudyDestination();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<string>();
  const [country, setCountry] = useState<string>();
  const [town, setTown] = useState<{ code: string; name: string }>();
  const [draft, setDraft] = useState("");
  const selectedCountry = country ?? countryCode;
  const selectedCategory = kind ?? (category === "all" ? "" : category);
  const selectedCity =
    town?.code === selectedCountry ? town.name : selectedCountry === countryCode ? city : "";
  const countries = options.map(({ code, label }) => ({ value: code, label }));
  if (countryCode && !countries.some(({ value }) => value === countryCode)) {
    countries.push({
      value: countryCode,
      label: new Intl.DisplayNames(locale, { type: "region" }).of(countryCode) ?? countryCode,
    });
  }
  const categories = Object.entries(copy.categories).map(([value, label]) => ({ value, label }));
  const validCode = /^[A-Z]{2}$/.test(selectedCountry) && selectedCountry !== "XK";
  const query = useQuery({
    queryKey: ["global-geographic-cities", selectedCountry],
    queryFn: () => searchGlobalCitiesClient({ countryCode: selectedCountry }),
    enabled: open && validCode,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 600000,
  });
  const cities = useMemo(() => {
    const source = validCode
      ? mergeCatalogCities(query.data, getStarterCatalogCities(selectedCountry)).cities
      : [];
    const names = new Set(source.map((item) => item.name));
    if (selectedCity && selectedCity !== manual) names.add(selectedCity);
    return Array.from(names)
      .sort((a, b) => a.localeCompare(b, locale))
      .map((value) => ({ value, label: value }));
  }, [validCode, query.data, selectedCountry, selectedCity, locale]);
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    function field(name: string, items: Choice[]) {
      const value = form.get(name);
      return value === manual
        ? String(form.get(name + "-other") ?? "").trim()
        : (items.find((item) => item.value === value)?.label ?? "");
    }
    const { url, body } = advertiserDraft("CliniGA Education — " + copy.post, [
      copy.post,
      text.category + " · " + field("category", categories),
      pricing.country + " · " + field("country", countries),
      copy.city + " · " + field("city", cities),
      String(form.get("description")).trim(),
    ]);
    setDraft(body);
    window.location.assign(url);
  }
  return (
    <details
      className="listing-request"
      id="ilan-talebi"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <NotebookPen size={19} aria-hidden="true" />
        {copy.post}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <form
        autoComplete="off"
        aria-label={copy.post}
        aria-describedby="listing-privacy"
        onSubmit={prepare}
        onChange={() => setDraft("")}
      >
        <div className="listing-request-fields">
          <ListingChoice
            name="category"
            title={text.category}
            other={other}
            options={categories}
            selection={selectedCategory}
            change={setKind}
          />
          <ListingChoice
            name="country"
            title={pricing.country}
            other={other}
            options={countries}
            selection={selectedCountry}
            change={(value) => {
              setCountry(value);
              setTown({ code: value, name: value === manual || value === "XK" ? manual : "" });
            }}
          />
          <ListingChoice
            key={selectedCountry}
            name="city"
            title={copy.city}
            other={other}
            options={cities}
            selection={selectedCity}
            change={(name) => setTown({ code: selectedCountry, name })}
            disabled={!selectedCountry}
          />
        </div>
        <label>
          {text.message}
          <textarea
            required
            name="description"
            rows={3}
            maxLength={260}
            dir="auto"
            onChange={(e) => {
              const field = e.currentTarget;
              field.setCustomValidity(field.value && !field.value.trim() ? text.message : "");
            }}
          />
        </label>
        <p id="listing-privacy">{text.privacy}</p>
        <div className="listing-request-footer">
          <Button
            type="submit"
            className="min-h-12 h-auto whitespace-normal rounded-full bg-navy text-white"
          >
            <Mail size={17} aria-hidden="true" />
            {text.draft}
          </Button>
          <small dir="ltr">{SITE.email}</small>
        </div>
        {draft && (
          <label>
            {text.manual}
            <textarea readOnly value={draft} rows={4} onFocus={(e) => e.currentTarget.select()} />
          </label>
        )}
      </form>
    </details>
  );
}
