import type { Metadata } from "next";
import { HomeView } from "@/components/pages/home-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/");

export default function Page() {
  return <HomeView locale="zh-CN" />;
}
