import type { Metadata } from "next";
import { DocsIntroView } from "@/components/pages/docs-intro-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs");

export default function Page() {
  return <DocsIntroView locale="zh-CN" />;
}
