"use client";

import { usePathname } from "next/navigation";
import { localeFromPathname, type Locale } from "./i18n";

/** Current locale derived from the URL prefix in client components. */
export function useLocale(): Locale {
  const pathname = usePathname();
  return localeFromPathname(pathname ?? "/");
}
