import type { Metadata } from "next";
import { ComponentsIndexView } from "@/components/pages/components-index-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/components");

export default function Page() {
  return <ComponentsIndexView locale="zh-CN" />;
}
