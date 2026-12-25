import type { Metadata, Viewport } from "next";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import { getUi } from "@/lib/content/ui";
import { alternateOgLocaleByLocale, ogLocaleByLocale, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

type ColorEntry = { hex?: string };
const lightColors = tokens.colors.light as unknown as Record<string, ColorEntry>;
const darkColors = tokens.colors.dark as unknown as Record<string, ColorEntry>;
const pageBackgrounds = [
  lightColors["surface.page"]?.hex && {
    media: "(prefers-color-scheme: light)",
    color: lightColors["surface.page"].hex,
  },
  darkColors["surface.page"]?.hex && {
    media: "(prefers-color-scheme: dark)",
    color: darkColors["surface.page"].hex,
  },
].filter((entry): entry is { media: string; color: string } => Boolean(entry));

export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  ...(pageBackgrounds.length > 0 ? { themeColor: pageBackgrounds } : {}),
};

/** Localized default metadata for a root layout (both locale trees share this). */
export function rootMetadata(locale: Locale): Metadata {
  const ui = getUi(locale);
  return {
    metadataBase: new URL(siteUrl),
    applicationName: ui.siteName,
    title: { default: ui.meta.title, template: "%s · bdesign" },
    description: ui.meta.description,
    openGraph: {
      type: "website",
      siteName: ui.siteName,
      locale: ogLocaleByLocale[locale],
      alternateLocale: [alternateOgLocaleByLocale[locale]],
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}
