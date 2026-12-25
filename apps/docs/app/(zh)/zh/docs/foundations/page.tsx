import type { Metadata } from "next";
import { FoundationsIndexView } from "@/components/pages/foundations-index-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/foundations");

export default function Page() {
  return <FoundationsIndexView locale="zh-CN" />;
}
