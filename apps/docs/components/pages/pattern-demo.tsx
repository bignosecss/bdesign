"use client";

import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { patternDemoMap, patternDemoMapEn } from "@/lib/pattern-demo-map";
import { useLocale } from "@/lib/use-locale";

/** Renders one pattern demo component, using the English module when T2 provides it. */
export function PatternDemo({ file, name }: { file: string; name: string }) {
  const locale = useLocale();
  const ui = getUi(locale);
  const fallback = patternDemoMap[file] ?? {};
  const module = (locale === "en" ? (patternDemoMapEn[file] ?? fallback) : fallback) ?? {};
  const Component = module[name] ?? fallback[name];
  if (!Component) {
    return (
      <p className="text-body-sm text-error-base">{formatMessage(ui.copy.missingDemo, { name })}</p>
    );
  }
  return <Component />;
}
