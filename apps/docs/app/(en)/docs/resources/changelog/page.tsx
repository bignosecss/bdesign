import type { Metadata } from "next";
import { ChangelogView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/resources/changelog");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/resources/changelog">
      <ChangelogView locale="en" />
    </DocsShell>
  );
}
