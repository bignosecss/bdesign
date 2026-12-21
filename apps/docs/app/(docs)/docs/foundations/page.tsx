import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";
import Link from "next/link";
import { foundations } from "@/lib/nav";

export const metadata = {
  title: "基础",
  description: "bdesign 的颜色、字体、间距、圆角、层级与动效 token 基础页面。",
};

export default function FoundationsIndex() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          基础
        </Heading>
        <Text tone="secondary">
          所有值都来自 DESIGN.md。页面上的色板、字号和间距不是手写的，是构建时从 tokens.json
          生成的。
        </Text>
      </div>
      <div className="bd-breakout grid gap-4 sm:grid-cols-2">
        {foundations.map((page) => (
          <Link key={page.slug} href={`/docs/foundations/${page.slug}`} className="no-underline">
            <Card className="h-full hover:border-border-strong">
              <CardHeader>
                <CardTitle>{page.title}</CardTitle>
                <CardDescription>{page.hint}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
