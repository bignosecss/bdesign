"use client";

import { DemoPreview } from "./demo-preview";
import { LazyDemo } from "./lazy-demo";

export type DemoItem = { name: string; code: string; html: string };

export function DemoRenderer({ component, demos }: { component: string; demos: DemoItem[] }) {
  return (
    <div className="flex flex-col gap-6">
      {demos.map((demo) => (
        <DemoPreview key={demo.name} name={demo.name} code={demo.code} html={demo.html}>
          <LazyDemo component={component} name={demo.name} missing="text" />
        </DemoPreview>
      ))}
    </div>
  );
}
