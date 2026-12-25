import type { Metadata } from "next";
import { PatternView } from "@/components/pages/pattern-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/patterns/forms");

export default function Page() {
  return <PatternView locale="zh-CN" pattern="forms" />;
}
