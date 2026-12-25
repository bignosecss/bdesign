import type { Metadata } from "next";
import { DesignMdView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/docs/resources/design-md");

export default function Page() {
  return <DesignMdView locale="en" />;
}
