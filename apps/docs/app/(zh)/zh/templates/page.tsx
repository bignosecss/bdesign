import type { Metadata } from "next";
import { TemplateIndexView } from "@/components/pages/template-index-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/templates");

export default function Page() {
  return <TemplateIndexView locale="zh-CN" />;
}
