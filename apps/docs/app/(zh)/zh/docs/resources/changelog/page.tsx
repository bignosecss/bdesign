import type { Metadata } from "next";
import { ChangelogView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/changelog");

export default function Page() {
  return <ChangelogView locale="zh-CN" />;
}
