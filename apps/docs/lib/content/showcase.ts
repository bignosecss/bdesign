import enShowcase from "@/content/en/showcase.json";
import zhShowcase from "@/content/zh-CN/showcase.json";
import type { ShowcaseContent } from "@/content/types";
import type { Locale } from "@/lib/i18n";

const showcase: Record<Locale, ShowcaseContent> = {
  en: enShowcase as ShowcaseContent,
  "zh-CN": zhShowcase as unknown as ShowcaseContent,
};

export const getShowcase = (locale: Locale) => showcase[locale];
