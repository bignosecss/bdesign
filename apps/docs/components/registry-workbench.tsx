"use client";

import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { addCommand, type PackageManager } from "@/lib/install";
import type { RegistryCatalogEntry } from "@/lib/registry-catalog";
import { CopyButton } from "./copy-button";
import { PackageManagerSwitch } from "./package-manager-switch";

/** Localized copy the registry workbench needs; placeholders use `{name}` and `{query}`. */
export type RegistryWorkbenchLabels = {
  heading: string;
  entriesCount: string;
  packageManager: string;
  filterLabel: string;
  filterPlaceholder: string;
  componentLabel: string;
  listAria: string;
  componentsGroup: string;
  aiElementsGroup: string;
  defaultLabel: string;
  installCommandLabel: string;
  openDocs: string;
  since: string;
  noResults: string;
  selectedStatus: string;
  copyCommandAria: string;
};

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";
const listButton = `flex min-h-11 w-full items-center rounded-md px-2 text-left text-body-md active:bg-surface-raised-high ${stateTransition} ${focusRing}`;
const fieldClass =
  "h-11 w-full rounded-md border border-border-control bg-surface-page px-3 text-body-lg text-content-primary placeholder:text-content-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function matchesQuery(entry: RegistryCatalogEntry, query: string): boolean {
  if (!query) return true;
  return entry.name.toLowerCase().includes(query) || entry.slug.toLowerCase().includes(query);
}

function roleGroups(entry: RegistryCatalogEntry) {
  return [
    { label: "variant", values: entry.variants, defaultValue: entry.defaults.variant },
    { label: "size", values: entry.sizes, defaultValue: entry.defaults.size },
    { label: "tone", values: entry.tones, defaultValue: entry.defaults.tone },
  ].filter((group) => group.values.length > 0);
}

function CommandRow({
  code,
  name,
  copyCommandAria,
}: {
  code: string;
  name: string;
  copyCommandAria: string;
}) {
  return (
    <div
      className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-surface-raised py-2 pr-2 pl-4"
      data-registry-command-row={name}
    >
      <code
        data-registry-command
        className="bd-no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap text-content-primary"
      >
        {code}
      </code>
      <CopyButton
        text={code}
        ariaLabel={formatMessage(copyCommandAria, { name })}
        track={{ event: "copy-install", data: { command: "registry", component: name } }}
      />
    </div>
  );
}

/**
 * Role spec for the selected component. Labels stay the meta.json role keys
 * (variant, size, tone); the default value is named, not only coloured.
 */
function RoleSpec({ entry, defaultLabel }: { entry: RegistryCatalogEntry; defaultLabel: string }) {
  const groups = roleGroups(entry);
  if (groups.length === 0) return null;
  return (
    <dl className="flex flex-col gap-2">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <dt className="w-14 shrink-0 text-caption text-content-tertiary">{group.label}</dt>
          <dd className="font-mono text-code text-content-secondary">
            {group.values.map((value, index) => {
              const isDefault = value === String(group.defaultValue);
              return (
                <span key={value}>
                  {index > 0 ? " · " : null}
                  <span className={isDefault ? "text-content-primary" : undefined}>{value}</span>
                  {isDefault ? (
                    <span className="font-sans text-caption text-content-tertiary">
                      {" "}
                      {defaultLabel}
                    </span>
                  ) : null}
                </span>
              );
            })}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function WorkbenchGroup({
  title,
  entries,
  selectedSlug,
  onSelect,
}: {
  title: string;
  entries: RegistryCatalogEntry[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}) {
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 px-2">
        <span className="text-caption text-content-secondary">{title}</span>
        <span className="font-mono text-caption text-content-tertiary tabular-nums">
          {entries.length}
        </span>
      </div>
      <ul role="list" className="flex flex-col">
        {entries.map((entry) => {
          const active = entry.slug === selectedSlug;
          return (
            <li key={entry.slug}>
              <button
                type="button"
                data-registry-entry={entry.slug}
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(entry.slug)}
                className={cn(
                  listButton,
                  active
                    ? "bg-surface-raised text-content-primary"
                    : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
                )}
              >
                <span className="truncate">{entry.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * CLI registry catalog. The server passes localized entries and copy; this
 * island owns only selection, filtering and the package-manager state. Desktop
 * shows a filterable component list beside the selected entry's roles, command
 * and docs link (the detail pane stays in view while the list scrolls); below
 * md a native select replaces the list.
 */
export function RegistryWorkbench({
  entries,
  labels,
}: {
  entries: RegistryCatalogEntry[];
  labels: RegistryWorkbenchLabels;
}) {
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState("button");
  const selectId = useId();
  const filterId = useId();
  const detailTitleId = useId();
  const selected = entries.find((entry) => entry.slug === selectedSlug) ?? entries[0];
  const components = entries.filter((entry) => entry.group === "components");
  const ai = entries.filter((entry) => entry.group === "ai");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredComponents = components.filter((entry) => matchesQuery(entry, normalizedQuery));
  const filteredAi = ai.filter((entry) => matchesQuery(entry, normalizedQuery));
  const hasResults = filteredComponents.length + filteredAi.length > 0;

  if (!selected) return null;

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    const nextNormalized = nextQuery.trim().toLowerCase();
    if (!nextNormalized) return;
    const matches = [...components, ...ai].filter((entry) => matchesQuery(entry, nextNormalized));
    const firstMatch = matches[0];
    if (firstMatch && !matches.some((entry) => entry.slug === selectedSlug)) {
      setSelectedSlug(firstMatch.slug);
    }
  }

  return (
    <section aria-labelledby="components" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="lg" id="components">
          {labels.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="tabular-nums">
          {formatMessage(labels.entriesCount, { count: entries.length })}
        </Text>
      </div>

      <div className="grid gap-6 md:grid-cols-[13.5rem_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1.5 md:hidden">
            <label htmlFor={selectId} className="text-caption text-content-secondary">
              {labels.componentLabel}
            </label>
            <select
              id={selectId}
              value={selected.slug}
              onChange={(event) => setSelectedSlug(event.target.value)}
              className={fieldClass}
            >
              <optgroup label={labels.componentsGroup}>
                {components.map((entry) => (
                  <option key={entry.slug} value={entry.slug}>
                    {entry.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label={labels.aiElementsGroup}>
                {ai.map((entry) => (
                  <option key={entry.slug} value={entry.slug}>
                    {entry.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div
            role="group"
            aria-label={labels.listAria}
            className="hidden min-w-0 flex-col gap-4 md:flex"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor={filterId} className="text-caption text-content-secondary">
                {labels.filterLabel}
              </label>
              <input
                id={filterId}
                type="search"
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder={labels.filterPlaceholder}
                autoComplete="off"
                spellCheck={false}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-3" data-registry-list>
              <WorkbenchGroup
                title={labels.componentsGroup}
                entries={filteredComponents}
                selectedSlug={selected.slug}
                onSelect={setSelectedSlug}
              />
              <WorkbenchGroup
                title={labels.aiElementsGroup}
                entries={filteredAi}
                selectedSlug={selected.slug}
                onSelect={setSelectedSlug}
              />
              {!hasResults ? (
                <p className="px-2 text-body-sm text-content-secondary text-pretty">
                  {formatMessage(labels.noResults, { query: query.trim() })}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <section
          aria-labelledby={detailTitleId}
          data-registry-detail={selected.slug}
          className="min-w-0 md:sticky md:top-20 md:self-start md:border-l md:border-border-default md:pl-6"
        >
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <Heading level={3} size="lg" id={detailTitleId}>
                  {selected.name}
                </Heading>
                <span className="font-mono text-code text-content-tertiary">{selected.slug}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-caption text-content-tertiary">
                <span>{selected.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{formatMessage(labels.since, { version: selected.since })}</span>
              </div>
            </div>
            <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
              {selected.description}
            </Text>
            <RoleSpec entry={selected} defaultLabel={labels.defaultLabel} />
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-caption text-content-secondary">
                  {labels.installCommandLabel}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="text-caption text-content-secondary">
                    {labels.packageManager}
                  </span>
                  <PackageManagerSwitch value={manager} onChange={setManager} />
                </div>
              </div>
              <CommandRow
                code={addCommand(manager, selected.slug)}
                name={selected.name}
                copyCommandAria={labels.copyCommandAria}
              />
            </div>
            <Link
              href={selected.href}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-sm text-label-md text-accent-text no-underline decoration-[1.5px] underline-offset-4 hover:underline",
                focusRing,
              )}
            >
              {formatMessage(labels.openDocs, { name: selected.name })}
              <span aria-hidden="true">→</span>
            </Link>
            <p role="status" className="sr-only">
              {formatMessage(labels.selectedStatus, { name: selected.name })}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
