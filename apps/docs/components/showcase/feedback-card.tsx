"use client";

import { Progress, Skeleton, Tabs, Text } from "@pterosaurscannotfly/bdesign-react";
import { ShowcaseCard } from "./card-shell";

export function FeedbackCard({ className }: { className?: string }) {
  return (
    <ShowcaseCard
      slot="feedback"
      label="反馈"
      hint="Tabs · Progress · Skeleton"
      href="/docs/components/tabs"
      linkLabel="Tabs 文档 →"
      className={className}
    >
      <Tabs defaultValue="progress" variant="filled">
        <Tabs.List aria-label="反馈示例">
          <Tabs.Tab value="progress">进度</Tabs.Tab>
          <Tabs.Tab value="loading">加载</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="progress" className="flex min-h-80 flex-col gap-5">
          <Progress value={64} label="索引 25 个来源" />
          <div className="flex items-center gap-4 rounded-lg border border-border-default bg-surface-muted p-3">
            <Progress value={60} label="已校验组件" variant="ring" className="w-24 shrink-0" />
            <Text as="p" size="body-sm" tone="secondary">
              环形进度用于紧凑的单值；数值来自真实进度，没有已知时长的等待交给状态词。
            </Text>
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="loading" className="flex min-h-80 flex-col gap-4">
          <Text as="p" size="body-sm" tone="secondary">
            正在载入预览…
          </Text>
          <div className="flex flex-col gap-2">
            <Skeleton variant="text" className="w-full" />
            <Skeleton variant="text" className="w-10/12" />
            <Skeleton variant="text" className="w-7/12" />
          </div>
          <Skeleton variant="block" className="h-20 w-full" />
        </Tabs.Panel>
      </Tabs>
    </ShowcaseCard>
  );
}
