"use client";

import { Basic as FieldBasic } from "../../../packages/react/src/components/Field/Field.demo";
import { Filled as TabsBasic } from "../../../packages/react/src/components/Tabs/Tabs.demo";
import { Basic as ToastBasic } from "../../../packages/react/src/components/Toast/Toast.demo";
import { ShowcaseCard } from "./showcase/card-shell";

/**
 * Three live components on the docs introduction page. Imports only the three
 * selected demo modules instead of the generated demo map.
 */
export function DocsIntroDemos() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <ShowcaseCard
        slot="intro-field"
        label="表单"
        hint="Field · Input"
        href="/docs/components/field"
        linkAriaLabel="查看 Field 组件文档"
      >
        <FieldBasic />
      </ShowcaseCard>
      <ShowcaseCard
        slot="intro-toast"
        label="浮层"
        hint="Toast"
        href="/docs/components/toast"
        linkAriaLabel="查看 Toast 组件文档"
      >
        <ToastBasic />
      </ShowcaseCard>
      <ShowcaseCard
        slot="intro-tabs"
        label="导航"
        hint="Tabs"
        href="/docs/components/tabs"
        linkAriaLabel="查看 Tabs 组件文档"
      >
        <TabsBasic />
      </ShowcaseCard>
    </div>
  );
}
