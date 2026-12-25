import type { Metadata } from "next";
import { RegistryView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/registry");

export default function Page() {
  return <RegistryView locale="zh-CN" />;
}
