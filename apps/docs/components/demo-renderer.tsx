"use client";

import { demoMap } from "@/lib/demo-map";
import { CodeBlock } from "./code-block";

export type DemoItem = { name: string; code: string; html: string };

export function DemoRenderer({ component, demos }: { component: string; demos: DemoItem[] }) {
  const module = demoMap[component] ?? {};

  return (
    <div className="flex flex-col gap-8">
      {demos.map((demo) => {
        const Component = module[demo.name];
        return (
          <section key={demo.name} className="flex flex-col gap-3">
            <div className="rounded-lg border border-border-default bg-surface-default p-6">
              {Component ? (
                <Component />
              ) : (
                <p className="text-body-sm text-error">示例 {demo.name} 没有导出。</p>
              )}
            </div>
            <CodeBlock html={demo.html} code={demo.code} title={demo.name} />
          </section>
        );
      })}
    </div>
  );
}
