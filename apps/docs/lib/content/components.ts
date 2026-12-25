import enA11y from "@/content/en/a11y.json";
import enComponents from "@/content/en/components.json";
import enVocabulary from "@/content/en/vocabulary.json";
import zhA11y from "@/content/zh-CN/a11y.json";
import zhComponents from "@/content/zh-CN/components.json";
import zhVocabulary from "@/content/zh-CN/vocabulary.json";
import type {
  A11yContent,
  A11yNote,
  ComponentOverlay,
  ComponentsContent,
  VocabularyContent,
} from "@/content/types";
import type { Locale } from "@/lib/i18n";

const componentsByLocale: Record<Locale, ComponentsContent> = {
  en: enComponents as ComponentsContent,
  "zh-CN": zhComponents as unknown as ComponentsContent,
};
const a11yByLocale: Record<Locale, A11yContent> = {
  en: enA11y as A11yContent,
  "zh-CN": zhA11y as unknown as A11yContent,
};
const vocabularyByLocale: Record<Locale, VocabularyContent> = {
  en: enVocabulary as VocabularyContent,
  "zh-CN": zhVocabulary as unknown as VocabularyContent,
};

export const getComponentsContent = (locale: Locale): ComponentsContent =>
  componentsByLocale[locale];

export function getComponentOverlay(locale: Locale, slug: string): ComponentOverlay | undefined {
  return componentsByLocale[locale][slug];
}

export function getA11yContent(locale: Locale): A11yContent {
  return a11yByLocale[locale];
}

export function getA11yNote(locale: Locale, componentName: string): A11yNote | undefined {
  return a11yByLocale[locale][componentName];
}

export function getVocabularyContent(locale: Locale): VocabularyContent {
  return vocabularyByLocale[locale];
}
