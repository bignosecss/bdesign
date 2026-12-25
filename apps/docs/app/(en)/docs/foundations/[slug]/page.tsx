import type { Metadata } from "next";
import { FoundationView } from "@/components/pages/foundation-view";
import { foundations } from "@/lib/nav";
import { metadataForPage } from "@/lib/seo";

export function generateStaticParams() {
  return foundations.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return metadataForPage("en", `/docs/foundations/${slug}`);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FoundationView locale="en" slug={slug} />;
}
