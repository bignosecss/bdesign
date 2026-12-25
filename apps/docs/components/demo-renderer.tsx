"use client";

import { getUi } from "@/lib/content/ui";
import { demoMap } from "@/lib/demo-map";
import { demoMapEn } from "@/lib/demo-map.en";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { DemoPreview } from "./demo-preview";

export type DemoItem = { name: string; code: string; html: string };

export function DemoRenderer({ component, demos }: { component: string; demos: DemoItem[] }) {
  const locale = useLocale();
  const ui = getUi(locale);
  // English pages use <Name>.demo.en.tsx when T2 has added it; otherwise the
  // Chinese demo module stays in place and check-translations flags the gap.
  const fallback = demoMap[component] ?? {};
  const module = (locale === "en" ? (demoMapEn[component] ?? fallback) : fallback) ?? {};

  return (
    <div className="flex flex-col gap-6">
      {demos.map((demo) => {
        const Component = module[demo.name] ?? fallback[demo.name];
        return (
          <DemoPreview key={demo.name} name={demo.name} code={demo.code} html={demo.html}>
            {Component ? (
              <Component />
            ) : (
              <p className="text-body-sm text-error-base">
                {formatMessage(ui.copy.missingDemo, { name: demo.name })}
              </p>
            )}
          </DemoPreview>
        );
      })}
    </div>
  );
}
