import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  Check,
  ChevronDown,
  Copy,
  Globe2,
  Mail,
  MapPin,
  Megaphone,
  Orbit,
} from "lucide-react";
import { SITE } from "@/data/site";
import { useStudyDestination } from "@/components/presentation/study-destinations";
import { usePortalPaymentsCopy } from "./portal-payments-copy";
import { advertiserCopy, advertiserDraft } from "./advertiser-copy";
import "./advertiser-studio.css";

export function AdvertiserStudio({ onPlans }: { onPlans?: () => void }) {
  const { locale, copy: pricing } = usePortalPaymentsCopy();
  const text = advertiserCopy(locale);
  const { options, europe } = useStudyDestination();
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState(0);
  const [customCategory, setCustomCategory] = useState("");
  const [message, setMessage] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const region = options.find((item) => item.code === country)?.label || europe.all;
  const place = [city.trim(), region].filter(Boolean).join(" · ");
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function openInquiry() {
      if (window.location.hash === "#reklam" && disclosure.current) disclosure.current.open = true;
    }
    window.addEventListener("hashchange", openInquiry);
    return () => window.removeEventListener("hashchange", openInquiry);
  }, []);
  const other = category === text.categories.length - 1;
  const topic = other && customCategory.trim() ? customCategory.trim() : text.categories[category];
  const { body, url } = advertiserDraft("CliniGA Education — " + text.subject, [
    text.subject,
    text.brand + " · " + brand.trim(),
    text.category + " · " + topic,
    pricing.country + " · " + place,
    start && text.start + " · " + start,
    end && text.end + " · " + end,
    "\r\n" + message.trim(),
  ]);

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trigger = (event.nativeEvent as SubmitEvent).submitter;
    if (trigger?.hasAttribute("data-copy-brief")) {
      try {
        await navigator.clipboard.writeText(body);
        setCopyState("copied");
      } catch {
        setCopyState("manual");
      }
      return;
    }
    window.location.assign(url);
  }

  return (
    <section id="reklam" className="campaign-studio" aria-labelledby="campaign-studio-title">
      <div className="container-prose campaign-studio-layout">
        <div className="campaign-studio-lead">
          <p className="campaign-studio-eyebrow">
            <Megaphone size={18} aria-hidden="true" />
            {pricing.advertisers}
          </p>
          <h2 id="campaign-studio-title">{text.title}</h2>
          <p>{text.intro}</p>
          <a href="#uyelik" onClick={onPlans}>
            {text.plans}
            <ArrowDownRight size={17} aria-hidden="true" />
          </a>
        </div>
        <form
          className="campaign-studio-form"
          aria-labelledby="campaign-studio-title"
          aria-describedby="campaign-privacy"
          autoComplete="off"
          onSubmit={prepare}
          onChange={() => setCopyState("idle")}
        >
          <details ref={disclosure} open>
            <summary>
              {text.subject}
              <ChevronDown size={20} aria-hidden="true" />
            </summary>
            <div className="campaign-studio-fields">
              <label className="campaign-full-row">
                {text.brand}
                <input
                  type="text"
                  dir="auto"
                  value={brand}
                  maxLength={60}
                  required
                  pattern=".*\S.*"
                  onChange={(event) => setBrand(event.target.value)}
                />
              </label>
              <label>
                {pricing.country}
                <select
                  value={country}
                  onChange={(event) => {
                    setCountry(event.target.value);
                    setCity("");
                  }}
                >
                  <option value="">{europe.all}</option>
                  {options.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {text.city}
                <input
                  type="text"
                  dir="auto"
                  value={city}
                  maxLength={42}
                  onChange={(event) => setCity(event.target.value)}
                />
              </label>
              <label className="campaign-full-row">
                {text.category}
                <select
                  value={category}
                  onChange={(event) => setCategory(Number(event.target.value))}
                >
                  {text.categories.map((label, index) => (
                    <option key={index} value={index}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {other && (
                <label className="campaign-full-row">
                  {text.category} · {text.categories[category]}
                  <input
                    type="text"
                    dir="auto"
                    value={customCategory}
                    maxLength={48}
                    required
                    pattern=".*\S.*"
                    onChange={(event) => setCustomCategory(event.target.value)}
                  />
                </label>
              )}
              <label>
                {text.start}
                <input
                  type="date"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                />
              </label>
              <label>
                {text.end}
                <input
                  type="date"
                  min={start || undefined}
                  value={end}
                  onChange={(event) => setEnd(event.target.value)}
                />
              </label>
              <label className="campaign-full-row">
                <span>
                  {text.message}
                  <small dir="ltr">{message.length} / 180</small>
                </span>
                <textarea
                  dir="auto"
                  rows={3}
                  placeholder={text.prompt}
                  required
                  maxLength={180}
                  value={message}
                  onChange={(event) => {
                    const { value } = event.currentTarget;
                    event.currentTarget.setCustomValidity(
                      value && !value.trim() ? text.prompt : "",
                    );
                    setMessage(value);
                  }}
                />
              </label>
              <p id="campaign-privacy" className="campaign-full-row">
                {text.privacy}
              </p>
              <div className="campaign-studio-actions campaign-full-row">
                <button type="submit">
                  <Mail size={18} aria-hidden="true" />
                  {text.draft}
                </button>
                <button type="submit" data-copy-brief="">
                  {copyState === "copied" ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <Copy size={18} aria-hidden="true" />
                  )}
                  {text.copy}
                </button>
              </div>
              <div className="campaign-full-row campaign-studio-feedback">
                <p role="status">
                  {copyState === "copied" ? text.copied : copyState === "manual" ? text.manual : ""}
                </p>
                {copyState === "manual" && (
                  <textarea
                    rows={5}
                    readOnly
                    value={body}
                    aria-label={text.manual}
                    onFocus={(event) => event.currentTarget.select()}
                  />
                )}
                <span dir="ltr">{SITE.email}</span>
              </div>
            </div>
          </details>
        </form>
        <figure className="campaign-example">
          <figcaption>
            <Globe2 size={17} aria-hidden="true" />
            {text.preview}
          </figcaption>
          <div className="campaign-example-poster">
            <Orbit className="campaign-example-orbit" strokeWidth={0.45} aria-hidden="true" />
            <span dir="auto">{topic}</span>
            <h3 dir="auto">{brand.trim() || text.brand}</h3>
            <p dir="auto">{message.trim() || text.prompt}</p>
            <div>
              <MapPin size={16} aria-hidden="true" />
              <bdi>{place}</bdi>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
