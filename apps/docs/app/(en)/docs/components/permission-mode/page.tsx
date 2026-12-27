import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { ComponentView } from "@/components/pages/component-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/components/permission-mode");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/components/permission-mode">
      <ComponentView locale="en" slug="permission-mode" />
    </DocsShell>
  );
}
