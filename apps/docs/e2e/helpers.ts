import type { Locator, Page } from "@playwright/test";
import enUi from "../content/en/ui.json" with { type: "json" };
import zhUi from "../content/zh-CN/ui.json" with { type: "json" };
import enRoutes from "../content/en/routes.json" with { type: "json" };
import zhRoutes from "../content/zh-CN/routes.json" with { type: "json" };
import zhVocabulary from "../content/zh-CN/vocabulary.json" with { type: "json" };
import { formatMessage, localeLabelByLocale, localePath, type Locale } from "../lib/i18n";

export type { Locale };

export type RouteContent = {
  kind: string;
  title: string;
  description: string;
  navLabel: string;
  heading?: string;
  slug?: string;
  toc?: Array<{ id: string; label: string }>;
};

export type RoutesContent = {
  labels: Record<string, string>;
  primaryNav: Array<{ id: string; label: string; href: string }>;
  sidebar: Array<{ id: string; label: string; routes: string[] }>;
  footer: Array<{ title: string; routes: string[] }>;
  pagerOrder: string[];
  sectionLabels: Record<string, string>;
  routes: Record<string, RouteContent>;
};

const uiByLocale: Record<Locale, typeof enUi> = { en: enUi, "zh-CN": zhUi };
const routesByLocale: Record<Locale, RoutesContent> = {
  en: enRoutes as unknown as RoutesContent,
  "zh-CN": zhRoutes as unknown as RoutesContent,
};

/** Localized UI copy for content-driven selectors and assertions. */
export function uiFor(locale: Locale): typeof enUi {
  return uiByLocale[locale];
}

/** Localized route metadata (labels, TOC, descriptions) for both locales. */
export function routesFor(locale: Locale): RoutesContent {
  return routesByLocale[locale];
}

/** Metadata for a logical route; throws when a spec references an unknown route. */
export function routeContent(locale: Locale, logical: string): RouteContent {
  const route = routesFor(locale).routes[logical];
  if (!route) throw new Error(`Unknown route: ${logical}`);
  return route;
}

/** Localized navigation label for a logical route (navbar, sidebar, pager, footer). */
export function routeLabel(locale: Locale, logical: string): string {
  return routeContent(locale, logical).navLabel;
}

/** Every indexable logical route, including the home page. */
export const LOGICAL_ROUTES: readonly string[] = Object.keys(routesFor("en").routes);

/** Localized pathname for a logical route; English is unprefixed, Chinese lives under /zh. */
export function routeIn(locale: Locale, logical: string): string {
  return localePath(locale, logical);
}

/** Fill a `{name}` template from content JSON. */
export function fill(template: string, values: Record<string, string | number>): string {
  return formatMessage(template, values);
}

/** Accessible name of the header language trigger in a given UI locale. */
export function languageTriggerName(ui: typeof enUi, current: Locale): string {
  return fill(ui.languageSwitcher.triggerAria, { language: localeLabelByLocale[current] });
}

/** The header language trigger for the current UI locale and language. */
export function languageTrigger(page: Page, ui: typeof enUi, current: Locale): Locator {
  return page.getByRole("banner").getByRole("button", { name: languageTriggerName(ui, current) });
}

/** A language menu item located by its native locale name. */
export function languageItem(menu: Locator, locale: Locale): Locator {
  return menu.getByRole("menuitem", { name: localeLabelByLocale[locale], exact: true });
}

/** Open the header language menu and return its menu locator. */
export async function openLanguageMenu(
  page: Page,
  ui: typeof enUi,
  current: Locale,
): Promise<Locator> {
  await languageTrigger(page, ui, current).click();
  const menu = page.getByRole("menu", { name: ui.languageSwitcher.menuAria });
  await menu.waitFor({ state: "visible" });
  return menu;
}

export const EN = uiFor("en");
export const ZH = uiFor("zh-CN");
export const EN_ROUTES = routesFor("en");
export const ZH_ROUTES = routesFor("zh-CN");

export type ChatTerm = {
  id: string;
  component: string;
  term: string;
  aliases: string[];
  category: string;
  description: string;
  note: string;
  sayThis: string;
  impl: string;
  related: string[];
  buildWith: string[];
};

const zhTerms = (zhVocabulary as unknown as { terms: ChatTerm[] }).terms;

/** Vocabulary baseline (zh-CN) used by e2e specs; structural fields are English in both locales. */
export const chatTerms: ChatTerm[] = zhTerms;

/** Terms that render on a given component's docs page. */
export function chatTermsForComponent(component: string): ChatTerm[] {
  return chatTerms.filter((term) => term.component === component);
}

/** Component names that own at least one vocabulary term, in term order. */
export const chatVocabularyComponents: string[] = [
  ...new Set(chatTerms.map((term) => term.component)),
];

/** Docs slug for a component name, matching gen-registry's slugify. */
export function chatComponentSlug(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

/** Ordered docs pages used by the pager (logical paths without trailing slash). */
export const docPages: ReadonlyArray<{ href: string; title: string }> = ZH_ROUTES.pagerOrder
  .filter((route) => route in ZH_ROUTES.routes)
  .map((route) => ({
    href: route,
    title: ZH_ROUTES.routes[route]?.navLabel ?? route,
  }));
