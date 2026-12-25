import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternView } from "@/components/pages/ai-pattern-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/patterns/ai/clarify");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/patterns/ai/clarify">
      <AiPatternView locale="en" slug="clarify" />
    </DocsShell>
  );
}
