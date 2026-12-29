import { Heading } from "@bdesign-react/Heading";
import { DemoPreview } from "@/components/demo-preview";
import { PageHeader } from "@/components/page-header";
import { getPatterns } from "@/lib/content/pages";
import { highlight } from "@/lib/highlight";
import type { Locale } from "@/lib/i18n";
import { getPatternDemoCode, patternDemos } from "@/lib/pattern-registry";
import { getPatternDemoCodeEn } from "@/content/generated/pattern-registry-en";
import { routeMetaFor } from "@/lib/seo";
import { PatternDemo } from "./pattern-demo";

export type PatternKey = "forms" | "feedback";

export async function PatternView({ locale, pattern }: { locale: Locale; pattern: PatternKey }) {
  const path = `/docs/patterns/${pattern}`;
  const meta = routeMetaFor(locale, path);
  const content = getPatterns(locale);
  const names = (patternDemos[pattern] ?? []).map((entry) => entry.name);
  const demoFile = `apps/docs/components/pattern-demos/${pattern}.demo${
    locale === "en" ? ".en" : ""
  }.tsx`;
  const demos = await Promise.all(
    names.map(async (name) => {
      const code =
        locale === "en" ? getPatternDemoCodeEn(pattern, name) : getPatternDemoCode(pattern, name);
      return {
        name,
        title: content[pattern].demos[name] ?? name,
        code,
        html: await highlight(code),
      };
    }),
  );

  return (
    <article className="flex flex-col gap-12">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />
      <section className="flex flex-col gap-6">
        <Heading level={2} size="lg">
          {content.examplesHeading}
        </Heading>
        <div className="flex flex-col gap-10">
          {demos.map((demo) => (
            <DemoPreview
              key={demo.name}
              name={demo.title}
              file={demoFile}
              code={demo.code}
              html={demo.html}
            >
              <PatternDemo file={pattern} name={demo.name} />
            </DemoPreview>
          ))}
        </div>
      </section>
    </article>
  );
}
