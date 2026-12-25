import type { Metadata } from "next";
import { RegistryView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/registry");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/resources/registry">
      <RegistryView locale="zh-CN" />
    </DocsShell>
  );
}
