import type { Metadata } from "next";
import { DesignMdView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/design-md");

export default function Page() {
  return <DesignMdView locale="zh-CN" />;
}
