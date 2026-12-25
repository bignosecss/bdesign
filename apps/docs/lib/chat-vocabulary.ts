/**
 * Locale-aware access to the AI chat motion vocabulary.
 *
 * Structural fields (id, term, aliases, component, category, impl, related,
 * buildWith) stay English on both locales; the description and note come from
 * content/<locale>/vocabulary.json. Extracted from the T3 Code thread
 * “AI Chat UI 动画术语可视词典” and tightened against bdesign's semantic roles.
 */
import type { VocabularyTerm } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import { getVocabularyContent } from "./content/components";

export type ChatTerm = VocabularyTerm;
export type ChatCategory = { id: string; label: string };

/** Terms whose card and live demo render on the given component's docs page. */
export function chatTermsForComponent(component: string): ChatTerm[];
export function chatTermsForComponent(locale: Locale, component: string): ChatTerm[];
export function chatTermsForComponent(first: Locale | string, second?: string): ChatTerm[] {
  const locale: Locale = second === undefined ? "zh-CN" : (first as Locale);
  const component = second ?? (first as string);
  return getVocabularyContent(locale).terms.filter((term) => term.component === component);
}

export function getChatCategories(locale: Locale): ChatCategory[] {
  return getVocabularyContent(locale).categories;
}

export function getChatTerms(locale: Locale): ChatTerm[] {
  return getVocabularyContent(locale).terms;
}

export function getChatTerm(locale: Locale, id: string): ChatTerm | undefined {
  return getVocabularyContent(locale).terms.find((term) => term.id === id);
}

/** Component names that own at least one vocabulary term, in term order. */
export function getChatVocabularyComponents(locale: Locale): string[] {
  return [...new Set(getChatTerms(locale).map((term) => term.component))];
}

/** Docs slug for a component name, matching gen-registry's slugify. */
export function chatComponentSlug(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

/** Compatibility exports for tooling and e2e specs that still read the zh baseline. */
export const chatTerms: ChatTerm[] = getChatTerms("zh-CN");
export const chatVocabularyComponents: string[] = getChatVocabularyComponents("zh-CN");
