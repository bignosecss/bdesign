import type { ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { htmlLangByLocale, type Locale } from "@/lib/i18n";
import { docsDisplay } from "./docs-fonts";
import { Providers } from "./providers";

/** Root document shared by both root layouts: server-rendered <html lang> per locale. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  const ui = getUi(locale);
  return (
    <html lang={htmlLangByLocale[locale]} suppressHydrationWarning className={docsDisplay.variable}>
      <body>
        <a href="#content" className="bd-skip-link">
          {ui.skipLink}
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
