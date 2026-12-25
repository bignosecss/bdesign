import type { Metadata } from "next";
import { PatternView } from "@/components/pages/pattern-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/patterns/feedback");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/patterns/feedback">
      <PatternView locale="en" pattern="feedback" />
    </DocsShell>
  );
}
