"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/lib/i18n";

/**
 * Keep the header triggers server-rendered while splitting the search panel's
 * client code (dialog, query layer, aliases) into its own chunk. Next preloads
 * that chunk at low priority and hydrates it with the header, so this trims the
 * main client bundle rather than deferring every byte until the panel opens.
 */
const SearchDialog = dynamic(() => import("./search-dialog").then((mod) => mod.SearchDialog));

export function SearchDialogLazy({ locale }: { locale?: Locale } = {}) {
  return <SearchDialog locale={locale} />;
}
