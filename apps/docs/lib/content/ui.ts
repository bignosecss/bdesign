import enUi from "@/content/en/ui.json";
import zhUi from "@/content/zh-CN/ui.json";
import type { Locale } from "@/lib/i18n";

export type UiContent = typeof enUi;

const uiByLocale: Record<Locale, UiContent> = {
  en: enUi,
  "zh-CN": zhUi as unknown as UiContent,
};

export function getUi(locale: Locale): UiContent {
  return uiByLocale[locale];
}
