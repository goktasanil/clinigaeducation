import type { WixArchiveLocale } from "@/data/wix-archive/types";

export const wixArchivePath = (language: WixArchiveLocale, slug: string) =>
  `/${language}/blog/archive/${encodeURIComponent(slug)}`;
