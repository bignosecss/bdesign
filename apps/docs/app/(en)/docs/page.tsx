import type { Metadata } from "next";
import { DocsIntroView } from "@/components/pages/docs-intro-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs">
      <DocsIntroView locale="en" />
    </DocsShell>
  );
}
