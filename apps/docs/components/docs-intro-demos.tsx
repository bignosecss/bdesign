import Link from "next/link";
import { getDocsIntro } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { getEntry } from "@/lib/registry";
import { LazyDemo } from "./lazy-demo";

function firstDemoName(component: string): string | null {
  const entry = getEntry(component.toLowerCase());
  const first = entry?.demos[0];
  if (!entry || !first) return null;
  return entry.demos.some((demo) => demo.name === "Basic") ? "Basic" : first.name;
}

/**
 * Three live components in one ruled specimen strip on the docs introduction.
 * Each lazy demo chunk is fetched only for these three components.
 */
export function DocsIntroDemos({ locale }: { locale: Locale }) {
  const labels = getDocsIntro(locale).introDemos;
  const cards = [
    {
      component: "Field",
      hint: labels.field.hint,
      linkLabel: labels.field.linkLabel,
      href: localePath(locale, "/docs/components/field"),
    },
    {
      component: "Toast",
      hint: labels.toast.hint,
      linkLabel: labels.toast.linkLabel,
      href: localePath(locale, "/docs/components/toast"),
    },
    {
      component: "Tabs",
      hint: labels.tabs.hint,
      linkLabel: labels.tabs.linkLabel,
      href: localePath(locale, "/docs/components/tabs"),
    },
  ] as const;

  return (
    <ul
      className="grid divide-y divide-border-default overflow-hidden rounded-lg bg-surface-raised sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      data-md-ignore
    >
      {cards.map(({ component, hint, linkLabel, href }) => {
        const demoName = firstDemoName(component);
        return (
          <li key={component} className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 font-mono text-code text-content-secondary">{hint}</span>
              <Link
                href={href}
                className="relative inline-flex min-h-6 shrink-0 items-center rounded-sm text-label-sm text-content-secondary underline decoration-border-default underline-offset-2 after:absolute after:-inset-2.5 after:content-[''] hover:text-content-primary hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {linkLabel} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="min-w-0">
              {demoName ? <LazyDemo component={component} name={demoName} /> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
