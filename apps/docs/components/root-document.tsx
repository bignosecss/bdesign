import type { ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { htmlLangByLocale, type Locale } from "@/lib/i18n";
import { docsDisplay } from "./docs-fonts";
import { Providers } from "./providers";

/**
 * Umami analytics is injected only into builds that opt in with
 * NEXT_PUBLIC_UMAMI_WEBSITE_ID (set in the ignored apps/docs/.env.production
 * for deploy builds); local, preview and CI builds render no tracker.
 */
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_HOST = (process.env.NEXT_PUBLIC_UMAMI_HOST || "https://stats.bignose.xyz").replace(
  /\/+$/,
  "",
);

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
        {UMAMI_WEBSITE_ID ? (
          <script
            defer
            src={`${UMAMI_HOST}/script.js`}
            data-website-id={UMAMI_WEBSITE_ID}
            data-host-url={UMAMI_HOST}
            data-domains="bdesign.bignose.xyz"
            data-performance="true"
            fetchPriority="low"
            referrerPolicy="no-referrer"
          />
        ) : null}
      </body>
    </html>
  );
}
