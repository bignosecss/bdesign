import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { foundations } from "@/lib/nav";

export const metadata = {
  title: "基础",
  description: "bdesign 的颜色、字体、间距、圆角、层级与动效 token 基础页面。",
};

export default function FoundationsIndex() {
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/foundations"
        title="基础"
        description="所有值都来自 DESIGN.md；色板、字号与间距在构建时从 tokens.json 生成。"
      />
      <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {foundations.map((page) => (
          <li key={page.slug} className="min-w-0 border-t border-border-default pt-3">
            <Link
              href={`/docs/foundations/${page.slug}`}
              className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <Heading
                level={2}
                size="lg"
                className="group-hover:underline group-hover:underline-offset-4"
              >
                {page.title}
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {page.hint}
              </Text>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
