import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";
import Link from "next/link";
import { categories, registry } from "@/lib/registry";

export const metadata = {
  title: "组件",
  description: "bdesign 的全部语义组件：用法规则、live demo、props 表、token 与无障碍说明。",
};

export default function ComponentsIndex() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          组件
        </Heading>
        <Text tone="secondary">
          {registry.length} 个语义组件。每个组件都有可执行的 usage 契约、活例子、类型生成的 props
          表和无障碍说明。
        </Text>
      </div>

      {categories.map((category) => (
        <section key={category.name} className="flex flex-col gap-3">
          <Heading level={2} size="md">
            {category.name}
          </Heading>
          <div className="bd-breakout grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {category.components.map((slug) => {
              const entry = registry.find((item) => item.slug === slug);
              if (!entry) return null;
              return (
                <Link key={slug} href={`/docs/components/${slug}`} className="no-underline">
                  <Card className="h-full hover:border-border-strong">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle>{entry.name}</CardTitle>
                        <Badge tone={entry.status === "stable" ? "success" : "warning"}>
                          {entry.status}
                        </Badge>
                      </div>
                      <CardDescription>{entry.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
