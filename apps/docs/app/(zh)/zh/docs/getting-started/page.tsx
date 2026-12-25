import type { Metadata } from "next";
import { GettingStartedView } from "@/components/pages/getting-started-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/getting-started");

export default function Page() {
  return <GettingStartedView locale="zh-CN" />;
}
