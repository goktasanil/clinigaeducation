import type { WixArchivePost } from "@/data/wix-archive/types";

export const detailLoaders = import.meta.glob<{ default: WixArchivePost }>(
  "../data/wix-archive/generated/article-[89ab]*.json",
);
