import type { Metadata } from "next";
import { TemplatePreviewView } from "@/components/pages/template-preview-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/templates/ai-chat");

export default function Page() {
  return <TemplatePreviewView locale="zh-CN" />;
}
