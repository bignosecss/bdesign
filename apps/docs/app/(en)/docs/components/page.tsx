import type { Metadata } from "next";
import { ComponentsIndexView } from "@/components/pages/components-index-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/components");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/components" wide>
      <ComponentsIndexView locale="en" />
    </DocsShell>
  );
}
