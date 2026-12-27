import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { ComponentView } from "@/components/pages/component-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/components/permission-mode");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/components/permission-mode">
      <ComponentView locale="zh-CN" slug="permission-mode" />
    </DocsShell>
  );
}
