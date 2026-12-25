import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternHubView } from "@/components/pages/ai-pattern-hub-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/patterns/ai");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/patterns/ai">
      <AiPatternHubView locale="en" />
    </DocsShell>
  );
}
