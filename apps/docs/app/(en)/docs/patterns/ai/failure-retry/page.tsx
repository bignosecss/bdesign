import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternView } from "@/components/pages/ai-pattern-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/patterns/ai/failure-retry");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/patterns/ai/failure-retry">
      <AiPatternView locale="en" slug="failure-retry" />
    </DocsShell>
  );
}
