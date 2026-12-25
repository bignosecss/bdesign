import type { Metadata } from "next";
import { DesignMdView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/resources/design-md");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/resources/design-md">
      <DesignMdView locale="en" />
    </DocsShell>
  );
}
