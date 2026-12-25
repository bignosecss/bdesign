"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { getUi } from "@/lib/content/ui";
import { demoMap } from "@/lib/demo-map";
import { demoMapEn } from "@/lib/demo-map.en";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

type DemoComponent = ComponentType<Record<string, never>>;

const lazyComponents = new Map<string, DemoComponent>();

function demoComponent({
  component,
  name,
  locale,
  missing,
  missingMessage,
}: {
  component: string;
  name: string;
  locale: "en" | "zh-CN";
  missing: "text" | "none";
  missingMessage: string;
}): DemoComponent {
  const key = [component, name, locale, missing, missingMessage].join("\u0000");
  const cached = lazyComponents.get(key);
  if (cached) return cached;
  const Component = dynamic(async () => {
    const zhLoader = demoMap[component];
    const zh = zhLoader ? await zhLoader() : {};
    const enLoader = locale === "en" ? demoMapEn[component] : undefined;
    const en = enLoader ? await enLoader() : zh;
    const Resolved = (locale === "en" ? (en[name] ?? zh[name]) : zh[name]) as
      ComponentType | undefined;
    if (!Resolved) {
      return {
        default: () =>
          missing === "text" ? (
            <p className="text-body-sm text-error-base">{missingMessage}</p>
          ) : null,
      };
    }
    return { default: Resolved };
  }) as DemoComponent;
  lazyComponents.set(key, Component);
  return Component;
}

/**
 * Renders one localized demo through its component's lazy chunk. Only the
 * requested component's demo module is fetched on the client; SSR resolves the
 * same module so the demo markup stays in the static HTML. Lazy components are
 * cached by key so remounting (DemoPreview reset) reuses the same component type.
 */
export function LazyDemo({
  component,
  name,
  missing = "none",
}: {
  component: string;
  name: string;
  /** "text" renders the localized missing-demo message; "none" renders nothing. */
  missing?: "text" | "none";
}) {
  const locale = useLocale();
  const ui = getUi(locale);
  const missingMessage = formatMessage(ui.copy.missingDemo, { name });
  const Demo = demoComponent({ component, name, locale, missing, missingMessage });
  return <Demo />;
}
