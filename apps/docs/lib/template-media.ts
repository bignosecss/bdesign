import type { Locale } from "./i18n";

/** Theme-paired template screenshots shared by the template gallery and home proof window. */
export function templateShotPath(locale: Locale, theme: "light" | "dark"): string {
  return `/templates/ai-chat/${locale}/${theme}.png`;
}

/** Built template app path; the initial `lang` query lets it mount in the docs locale. */
export const TEMPLATE_APP_PATH = "/templates/ai-chat/app/";

export function templateAppPath(locale: Locale): string {
  return `${TEMPLATE_APP_PATH}?lang=${encodeURIComponent(locale)}`;
}
