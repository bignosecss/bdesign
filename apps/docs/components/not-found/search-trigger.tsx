"use client";

import { Button } from "@bdesign-react/Button";
import { getUi } from "@/lib/content/ui";
import type { Locale } from "@/lib/i18n";
import { openSearch } from "@/lib/search-open";
import styles from "./not-found.module.css";

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0">
      <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M13.2 13.2 17 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** In-page search entry that opens the shared docs search dialog. */
export function NotFoundSearchTrigger({ locale }: { locale: Locale }) {
  const copy = getUi(locale).notFound;
  return (
    <Button
      variant="outlined"
      size="md"
      onClick={(event) => openSearch(event.currentTarget)}
      className={styles.searchTrigger}
    >
      <SearchIcon />
      <span className="min-w-0 truncate">{copy.search.trigger}</span>
      <kbd
        aria-hidden="true"
        className="ml-auto flex-none font-mono text-caption text-content-secondary"
      >
        ⌘K
      </kbd>
    </Button>
  );
}
