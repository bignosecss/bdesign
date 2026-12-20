"use client";

import { demoMap } from "@/lib/demo-map";
import { DemoPreview } from "./demo-preview";

export type DemoItem = { name: string; code: string; html: string };

export function DemoRenderer({ component, demos }: { component: string; demos: DemoItem[] }) {
  const module = demoMap[component] ?? {};

  return (
    <div className="flex flex-col gap-6">
      {demos.map((demo) => {
        const Component = module[demo.name];
        return (
          <DemoPreview key={demo.name} name={demo.name} code={demo.code} html={demo.html}>
            {Component ? (
              <Component />
            ) : (
              <p className="text-body-sm text-error-base">示例 {demo.name} 没有导出。</p>
            )}
          </DemoPreview>
        );
      })}
    </div>
  );
}
