import type { Metadata } from "next";
import { FoundationView } from "@/components/pages/foundation-view";
import { foundations } from "@/lib/nav";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export function generateStaticParams() {
  return foundations.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return metadataForPage("zh-CN", `/docs/foundations/${slug}`);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <DocsShell locale="zh-CN" path={`/docs/foundations/${slug}`}>
      <FoundationView locale="zh-CN" slug={slug} />
    </DocsShell>
  );
}
