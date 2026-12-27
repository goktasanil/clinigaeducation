import { useState, type FormEvent } from "react";
import { Mail, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SITE } from "@/data/site";
import { advertiserCopy, advertiserDraft } from "./advertiser-copy";
import { usePortalMarketplaceCopy, type MarketplaceKind } from "./portal-marketplace-copy";
import { usePortalPaymentsCopy } from "./portal-payments-copy";

export function StudentListingDraft({
  category,
  location,
}: {
  category: MarketplaceKind | "all";
  location: string;
}) {
  const { copy, locale } = usePortalMarketplaceCopy();
  const { copy: pricing } = usePortalPaymentsCopy();
  const text = advertiserCopy(locale);
  const [draft, setDraft] = useState("");
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { url, body } = advertiserDraft("CliniGA Education — " + copy.post, [
      copy.post,
      String(form.get("category")),
      String(form.get("place")).trim(),
      String(form.get("description")).trim(),
    ]);
    setDraft(body);
    window.location.assign(url);
  }
  const field =
    "block mt-2 w-full rounded-xl border border-slate-300 p-3 text-base text-navy bg-white focus-visible:outline-2 focus-visible:outline-navy";
  return (
    <Dialog onOpenChange={() => setDraft("")}>
      <DialogTrigger asChild>
        <Button className="min-h-11 h-auto whitespace-normal rounded-full bg-navy text-white hover:bg-navy/90">
          <Plus aria-hidden="true" className="h-4 w-4" />
          {copy.post}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88svh] overflow-y-auto rounded-3xl bg-white sm:rounded-3xl">
        <DialogTitle className="pe-6 font-display text-2xl text-navy">{copy.post}</DialogTitle>
        <DialogDescription>{text.privacy}</DialogDescription>
        <form
          className="grid gap-4 text-sm font-medium text-navy"
          onSubmit={prepare}
          onChange={() => setDraft("")}
          autoComplete="off"
        >
          <label>
            {text.category}
            <select
              className={field}
              name="category"
              defaultValue={category === "all" ? "" : copy.categories[category]}
              required
            >
              <option disabled value="">
                {text.category}
              </option>
              {Object.entries(copy.categories).map(([key, label]) => (
                <option key={key}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            {pricing.country} · {copy.city}
            <input
              className={field}
              name="place"
              defaultValue={location}
              maxLength={90}
              required
              pattern=".*\S.*"
              dir="auto"
            />
          </label>
          <label>
            {text.message}
            <textarea
              className={field}
              name="description"
              required
              rows={3}
              maxLength={260}
              dir="auto"
              onChange={(e) => {
                const element = e.currentTarget;
                element.setCustomValidity(
                  element.value && !element.value.trim() ? text.message : "",
                );
              }}
            />
          </label>
          <Button
            type="submit"
            className="min-h-12 h-auto whitespace-normal rounded-xl bg-navy text-white"
          >
            <Mail size={17} aria-hidden="true" />
            {text.draft}
          </Button>
          {draft && (
            <label>
              {text.manual}
              <textarea
                className={field}
                readOnly
                value={draft}
                rows={4}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
          <small dir="ltr">{SITE.email}</small>
        </form>
      </DialogContent>
    </Dialog>
  );
}
