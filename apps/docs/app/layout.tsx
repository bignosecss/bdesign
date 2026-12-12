import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { DocsSidebar } from "@/components/sidebar";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: { default: "bdesign", template: "%s · bdesign" },
  description: "bdesign 是一套可验证、可自我展示的设计系统：单一事实源、语义组件、强制校验。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Providers>
          <SiteHeader />
          <div className="mx-auto flex w-full max-w-[var(--layout-page-max-width)] gap-8 px-5 py-6">
            <DocsSidebar />
            <main id="content" className="min-w-0 flex-1 pb-16">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
