"use client";

import dynamic from "next/dynamic";

/**
 * Defer the search panel's client code (dialog, query layer, aliases) until the
 * client runtime asks for it, while still server-rendering the header triggers.
 * Only the trigger markup participates in first paint; opening or warming the
 * panel loads its chunk.
 */
const SearchDialog = dynamic(() => import("./search-dialog").then((mod) => mod.SearchDialog));

export function SearchDialogLazy() {
  return <SearchDialog />;
}
