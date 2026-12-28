import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import type { ChangelogContent, ChangelogEntry, ChangelogRelease } from "@/content/types";
import { getChangelog } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { routeMetaFor } from "@/lib/seo";

const textLink =
  "rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";
const metaLink =
  "rounded-sm underline underline-offset-4 hover:text-content-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function releaseId(version: string) {
  return `release-${version.replaceAll(".", "-")}`;
}

export function ChangelogView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/resources/changelog");
  const content = getChangelog(locale);

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/resources/changelog"
        title={meta.heading}
        description={meta.description}
      />
      <div className="flex flex-col">
        {content.releases.map((release, index) => (
          <ReleaseSection
            key={release.version}
            release={release}
            latest={index === 0}
            locale={locale}
            labels={content.labels}
          />
        ))}
      </div>
    </article>
  );
}

function ReleaseSection({
  release,
  latest,
  locale,
  labels,
}: {
  release: ChangelogRelease;
  latest: boolean;
  locale: Locale;
  labels: ChangelogContent["labels"];
}) {
  const id = releaseId(release.version);
  const separator = locale === "zh-CN" ? "：" : ": ";

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-t border-border-default py-7 first:border-t-0 first:pt-0 last:pb-0"
    >
      <div className="grid gap-4 md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-col md:items-start md:gap-2">
          <span className="flex items-center gap-2">
            {latest ? <span aria-hidden="true" className="size-1.5 bg-accent-base" /> : null}
            <span className="font-mono text-code text-content-primary">v{release.version}</span>
          </span>
          <time dateTime={release.date} className="font-mono text-caption text-content-tertiary">
            {release.date}
          </time>
          <span className="flex flex-wrap items-center gap-2">
            {latest ? (
              <span className="text-label-sm text-content-tertiary">{labels.latest}</span>
            ) : null}
            {release.migration ? (
              <span className="inline-flex h-5 items-center border border-border-strong px-1.5 text-label-sm whitespace-nowrap text-content-secondary">
                {labels.migration}
              </span>
            ) : null}
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 id={`${id}-title`} className="text-headline-lg text-content-primary">
              {release.title}
            </h2>
            <p className="bd-measure-prose text-body-md text-content-secondary">
              <RichText text={release.lead} locale={locale} />
            </p>
          </div>

          {release.migration ? (
            <div className="flex flex-col gap-2">
              <h3 className="text-label-md text-content-secondary">{labels.upgrade}</h3>
              <ul className="flex flex-col gap-2 border-l-2 border-border-strong pl-3">
                {release.migration.map((item) => (
                  <li key={item} className="text-body-md text-content-secondary">
                    <RichText text={item} locale={locale} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-col gap-4">
            {release.groups.map((group) => (
              <div
                key={group.label}
                className="grid gap-1.5 md:grid-cols-[3.5rem_minmax(0,1fr)] md:gap-4"
              >
                <h3 className="text-label-md text-content-secondary">{group.label}</h3>
                <ul className="flex flex-col gap-2.5">
                  {group.items.map((entry) => (
                    <li
                      key={entry.object}
                      className="bd-measure-prose text-body-md text-content-secondary"
                    >
                      <EntryTerm entry={entry} locale={locale} newTabSuffix={labels.newTabSuffix} />
                      <span>{separator}</span>
                      <RichText text={entry.body} locale={locale} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <SourceLinks release={release} newTabSuffix={labels.newTabSuffix} />
        </div>
      </div>
    </section>
  );
}

function EntryTerm({
  entry,
  locale,
  newTabSuffix,
}: {
  entry: ChangelogEntry;
  locale: Locale;
  newTabSuffix: string;
}) {
  const type = entry.mono === false ? "" : "font-mono";
  if (!entry.href) {
    return <span className={`${type} text-content-primary`}>{entry.object}</span>;
  }

  const external = /^https?:\/\//.test(entry.href);
  const href = external ? entry.href : localePath(locale, entry.href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`${type} ${textLink}`}
    >
      {entry.object}
      {external ? <span className="sr-only">{newTabSuffix}</span> : null}
    </a>
  );
}

function SourceLinks({
  release,
  newTabSuffix,
}: {
  release: ChangelogRelease;
  newTabSuffix: string;
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-caption text-content-tertiary">
      <a href={release.source.href} target="_blank" rel="noreferrer" className={metaLink}>
        {release.source.label}
        <span className="sr-only">{newTabSuffix}</span>
      </a>
      {release.compare ? (
        <>
          <span aria-hidden="true">·</span>
          <a href={release.compare.href} target="_blank" rel="noreferrer" className={metaLink}>
            {release.compare.label}
            <span className="sr-only">{newTabSuffix}</span>
          </a>
        </>
      ) : null}
    </p>
  );
}
