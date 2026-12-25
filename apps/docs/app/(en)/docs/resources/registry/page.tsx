import type { Metadata } from "next";
import { RegistryView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("en", "/docs/resources/registry");

export default function Page() {
  return (
    <DocsShell locale="en" path="/docs/resources/registry">
      <RegistryView locale="en" />
    </DocsShell>
  );
}
