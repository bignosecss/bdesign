import type { Metadata } from "next";
import { FoundationsIndexView } from "@/components/pages/foundations-index-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/foundations");

export default function Page() {
  return <FoundationsIndexView locale="en" />;
}
