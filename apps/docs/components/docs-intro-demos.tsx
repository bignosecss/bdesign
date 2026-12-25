import { getDocsIntro } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { getEntry } from "@/lib/registry";
import { LazyDemo } from "./lazy-demo";
import { ShowcaseCard } from "./showcase/card-shell";

function firstDemoName(component: string): string | null {
  const entry = getEntry(component.toLowerCase());
  const first = entry?.demos[0];
  if (!entry || !first) return null;
  return entry.demos.some((demo) => demo.name === "Basic") ? "Basic" : first.name;
}

/**
 * Three live components on the docs introduction page. Each lazy demo chunk is
 * fetched only for these three components.
 */
export function DocsIntroDemos({ locale }: { locale: Locale }) {
  const labels = getDocsIntro(locale).introDemos;
  const cards = [
    { component: "Field", slot: "intro-field", ...labels.field },
    { component: "Toast", slot: "intro-toast", ...labels.toast },
    { component: "Tabs", slot: "intro-tabs", ...labels.tabs },
  ] as const;

  return (
    <div className="grid gap-4 md:grid-cols-3" data-md-ignore>
      {cards.map(({ component, slot, label, hint, linkLabel }) => {
        const demoName = firstDemoName(component);
        return (
          <ShowcaseCard
            key={slot}
            slot={slot}
            label={label}
            hint={hint}
            href={localePath(locale, `/docs/components/${component.toLowerCase()}`)}
            linkLabel={linkLabel}
          >
            {demoName ? <LazyDemo component={component} name={demoName} /> : null}
          </ShowcaseCard>
        );
      })}
    </div>
  );
}
