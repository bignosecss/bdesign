import type { Metadata, Viewport } from "next";
import { RootDocument } from "@/components/root-document";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";
import "../globals.css";

export const metadata: Metadata = rootMetadata("zh-CN");
export const viewport: Viewport = rootViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="zh-CN">{children}</RootDocument>;
}
