import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { categories, registry } from "@/lib/registry";

export const metadata = {
  title: "组件",
  description: "bdesign 的全部语义组件：用法规则、live demo、props 表、token 与无障碍说明。",
};

export default function ComponentsIndex() {
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/components"
        title="组件"
        description={`${registry.length} 个语义组件，每个都有用法规则、live demo、props 表与无障碍说明。`}
      />

      {categories.map((category) => (
        <section key={category.name} className="flex flex-col gap-4">
          <Heading level={2} size="lg">
            {category.name}
          </Heading>
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {category.components.map((slug) => {
              const entry = registry.find((item) => item.slug === slug);
              if (!entry) return null;
              return (
                <li key={slug} className="min-w-0 border-t border-border-default pt-3">
                  <Link
                    href={`/docs/components/${slug}`}
                    className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <span className="text-label-md font-semibold text-content-primary group-hover:underline group-hover:underline-offset-4">
                      {entry.name}
                    </span>
                    <Text as="p" size="body-sm" tone="secondary">
                      {entry.description}
                    </Text>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
