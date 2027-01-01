import type { Locale } from "./i18n";

/** Theme-paired template screenshots shared by the template gallery and home proof window. */
export function templateShotPath(locale: Locale, theme: "light" | "dark"): string {
  return `/templates/ai-chat/${locale}/${theme}.png`;
}
