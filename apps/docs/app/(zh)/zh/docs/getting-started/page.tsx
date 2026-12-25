import type { Metadata } from "next";
import { GettingStartedView } from "@/components/pages/getting-started-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/getting-started");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/getting-started">
      <GettingStartedView locale="zh-CN" />
    </DocsShell>
  );
}
