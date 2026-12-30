import type { Metadata } from "next";
import { NotFoundPage } from "@/components/not-found/not-found-page";
import { Providers } from "@/components/providers";
import { getUi } from "@/lib/content/ui";
import { releaseVersion } from "@/lib/release";
import "./globals.css";

const en = getUi("en").notFound;

export const metadata: Metadata = {
  title: en.title,
  description: en.description,
};

/**
 * Global 404: static export writes out/404.html; serve and nginx return it with status 404.
 * Next skips app layouts for this file, so it renders the document, providers, shared site
 * shell and search dialog itself. The requested locale is resolved from the /zh prefix on the
 * client because the exported HTML is shared by every unmatched path.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <NotFoundPage version={releaseVersion} />
        </Providers>
      </body>
    </html>
  );
}
