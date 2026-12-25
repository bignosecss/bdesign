import type { Metadata } from "next";
import { FoundationsIndexView } from "@/components/pages/foundations-index-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/foundations");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/foundations">
      <FoundationsIndexView locale="en" />
    </DocsShell>
  );
}
