import type { Metadata, Viewport } from "next";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import "./globals.css";
import { Providers } from "@/components/providers";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  ...(pageBackgrounds.length > 0 ? { themeColor: pageBackgrounds } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "bdesign",
  title: { default: "bdesign — 一套能自我验证的设计系统", template: "%s · bdesign" },
  description: "bdesign 是一套可验证、可自我展示的设计系统：单一事实源、语义组件、强制校验。",
  openGraph: {
    type: "website",
    siteName: "bdesign",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <a href="#content" className="bd-skip-link">
          跳到主要内容
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
