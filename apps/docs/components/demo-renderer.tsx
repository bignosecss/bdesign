"use client";

import { useLocale } from "@/lib/use-locale";
import { DemoPreview } from "./demo-preview";
import { LazyDemo } from "./lazy-demo";

export type DemoItem = { name: string; code: string; html: string };

export function DemoRenderer({ component, demos }: { component: string; demos: DemoItem[] }) {
  const locale = useLocale();
  const file = `packages/react/src/components/${component}/${component}.demo${
    locale === "en" ? ".en" : ""
  }.tsx`;

  return (
    <div className="flex flex-col gap-10">
      {demos.map((demo) => (
        <DemoPreview key={demo.name} name={demo.name} file={file} code={demo.code} html={demo.html}>
          <LazyDemo component={component} name={demo.name} missing="text" />
        </DemoPreview>
      ))}
    </div>
  );
}
