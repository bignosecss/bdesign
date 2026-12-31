import enAiPatterns from "@/content/en/ai-patterns.json";
import enChangelog from "@/content/en/changelog.json";
import enDocs from "@/content/en/docs.json";
import enFoundations from "@/content/en/foundations.json";
import enGettingStarted from "@/content/en/getting-started.json";
import enHome from "@/content/en/home.json";
import enPatterns from "@/content/en/patterns.json";
import enResources from "@/content/en/resources.json";
import enShowcase from "@/content/en/showcase.json";
import enTemplates from "@/content/en/templates.json";
import zhAiPatterns from "@/content/zh-CN/ai-patterns.json";
import zhChangelog from "@/content/zh-CN/changelog.json";
import zhDocs from "@/content/zh-CN/docs.json";
import zhFoundations from "@/content/zh-CN/foundations.json";
import zhGettingStarted from "@/content/zh-CN/getting-started.json";
import zhHome from "@/content/zh-CN/home.json";
import zhPatterns from "@/content/zh-CN/patterns.json";
import zhResources from "@/content/zh-CN/resources.json";
import zhShowcase from "@/content/zh-CN/showcase.json";
import zhTemplates from "@/content/zh-CN/templates.json";
import type {
  AiPatternsContent,
  ChangelogContent,
  DocsIntroContent,
  FoundationsContent,
  GettingStartedContent,
  HomeContent,
  PatternsContent,
  ResourcesContent,
  ShowcaseContent,
  TemplatesContent,
} from "@/content/types";
import type { Locale } from "@/lib/i18n";

type Localized<T> = Record<Locale, T>;

const aiPatterns: Localized<AiPatternsContent> = {
  en: enAiPatterns as AiPatternsContent,
  "zh-CN": zhAiPatterns as unknown as AiPatternsContent,
};
const changelog: Localized<ChangelogContent> = {
  en: enChangelog as ChangelogContent,
  "zh-CN": zhChangelog as unknown as ChangelogContent,
};
const home: Localized<HomeContent> = {
  en: enHome as HomeContent,
  "zh-CN": zhHome as unknown as HomeContent,
};
const docs: Localized<DocsIntroContent> = {
  en: enDocs as DocsIntroContent,
  "zh-CN": zhDocs as unknown as DocsIntroContent,
};
const gettingStarted: Localized<GettingStartedContent> = {
  en: enGettingStarted as GettingStartedContent,
  "zh-CN": zhGettingStarted as unknown as GettingStartedContent,
};
const foundations: Localized<FoundationsContent> = {
  en: enFoundations as FoundationsContent,
  "zh-CN": zhFoundations as unknown as FoundationsContent,
};
const patterns: Localized<PatternsContent> = {
  en: enPatterns as PatternsContent,
  "zh-CN": zhPatterns as unknown as PatternsContent,
};
const resources: Localized<ResourcesContent> = {
  en: enResources as ResourcesContent,
  "zh-CN": zhResources as unknown as ResourcesContent,
};
const showcase: Localized<ShowcaseContent> = {
  en: enShowcase as ShowcaseContent,
  "zh-CN": zhShowcase as unknown as ShowcaseContent,
};
const templates: Localized<TemplatesContent> = {
  en: enTemplates as TemplatesContent,
  "zh-CN": zhTemplates as unknown as TemplatesContent,
};

export const getAiPatterns = (locale: Locale) => aiPatterns[locale];
export const getChangelog = (locale: Locale) => changelog[locale];
export const getHome = (locale: Locale) => home[locale];
export const getDocsIntro = (locale: Locale) => docs[locale];
export const getGettingStarted = (locale: Locale) => gettingStarted[locale];
export const getFoundations = (locale: Locale) => foundations[locale];
export const getPatterns = (locale: Locale) => patterns[locale];
export const getResources = (locale: Locale) => resources[locale];
export const getShowcase = (locale: Locale) => showcase[locale];
export const getTemplates = (locale: Locale) => templates[locale];
