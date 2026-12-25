import type { Metadata } from "next";
import { HomeView } from "@/components/pages/home-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("en", "/");

export default function Page() {
  return <HomeView locale="en" />;
}
