import type { ReactNode } from "react";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";

const TOKEN = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/")) return href;
  const [beforeHash = "", hash] = href.split("#");
  const [path = "", query] = beforeHash.split("?");
  const localized = localePath(locale, path || "/");
  return `${localized}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

/**
 * Inline prose renderer for content strings: `code spans` become monospace
 * code, [links](/docs/...) are localized, and {placeholders} are filled from
 * `values`. Everything else renders as plain text.
 */
export function RichText({
  text,
  locale,
  values,
}: {
  text: string;
  locale: Locale;
  values?: Record<string, string | number>;
}) {
  const source = values ? formatMessage(text, values) : text;
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of source.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(source.slice(last, index));
    if (match[1] !== undefined) {
      nodes.push(
        <code key={key++} className="font-mono text-content-primary wrap-anywhere">
          {match[1]}
        </code>,
      );
    } else {
      const rawHref = match[3] ?? "/";
      const href = localizeHref(locale, rawHref);
      const external = /^https?:\/\//.test(rawHref);
      nodes.push(
        <a
          key={key++}
          href={href}
          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
          className="rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {match[2]}
        </a>,
      );
    }
    last = index + match[0].length;
  }
  if (last < source.length) nodes.push(source.slice(last));
  return <>{nodes}</>;
}
