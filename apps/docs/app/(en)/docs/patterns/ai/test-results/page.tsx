import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternView } from "@/components/pages/ai-pattern-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/patterns/ai/test-results");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/patterns/ai/test-results">
      <AiPatternView locale="en" slug="test-results" />
    </DocsShell>
  );
}
