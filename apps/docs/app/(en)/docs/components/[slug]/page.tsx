import type { Metadata } from "next";
import { ComponentView } from "@/components/pages/component-view";
import { registry } from "@/lib/registry";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export function generateStaticParams() {
  return registry.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return metadataForPage("en", `/docs/components/${slug}`);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <DocsShell locale="en" path={`/docs/components/${slug}`}>
      <ComponentView locale="en" slug={slug} />
    </DocsShell>
  );
}
