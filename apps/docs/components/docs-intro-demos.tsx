"use client";

import { getDocsIntro } from "@/lib/content/pages";
import type { ComponentType } from "react";
import { demoMap } from "@/lib/demo-map";
import { demoMapEn } from "@/lib/demo-map.en";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./showcase/card-shell";

function firstDemo(demos: Record<string, ComponentType> | undefined): ComponentType | undefined {
  if (!demos) return undefined;
  return (demos.Basic ?? Object.values(demos)[0]) as ComponentType | undefined;
}

function demoFor(locale: "en" | "zh-CN", component: string): ComponentType | undefined {
  const zh = firstDemo(demoMap[component] as Record<string, ComponentType> | undefined);
  const en = firstDemo(demoMapEn[component] as Record<string, ComponentType> | undefined);
  return locale === "en" ? (en ?? zh) : zh;
}

/**
 * Three live components on the docs introduction page. Uses the generated demo
 * maps so the English locale selects T2's *.demo.en.tsx modules when present
 * and falls back to the Chinese demo modules until then. Components without a
 * `Basic` export (Tabs exports `Filled`/`Underlined`) use their first demo.
 */
export function DocsIntroDemos() {
  const locale = useLocale();
  const labels = getDocsIntro(locale).introDemos;
  const FieldBasic = demoFor(locale, "Field");
  const ToastBasic = demoFor(locale, "Toast");
  const TabsBasic = demoFor(locale, "Tabs");

  return (
    <div className="grid gap-4 md:grid-cols-3" data-md-ignore>
      <ShowcaseCard
        slot="intro-field"
        label={labels.field.label}
        hint={labels.field.hint}
        href={localePath(locale, "/docs/components/field")}
        linkLabel={labels.field.linkLabel}
      >
        {FieldBasic ? <FieldBasic /> : null}
      </ShowcaseCard>
      <ShowcaseCard
        slot="intro-toast"
        label={labels.toast.label}
        hint={labels.toast.hint}
        href={localePath(locale, "/docs/components/toast")}
        linkLabel={labels.toast.linkLabel}
      >
        {ToastBasic ? <ToastBasic /> : null}
      </ShowcaseCard>
      <ShowcaseCard
        slot="intro-tabs"
        label={labels.tabs.label}
        hint={labels.tabs.hint}
        href={localePath(locale, "/docs/components/tabs")}
        linkLabel={labels.tabs.linkLabel}
      >
        {TabsBasic ? <TabsBasic /> : null}
      </ShowcaseCard>
    </div>
  );
}
