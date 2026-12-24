"use client";

import { Badge, Button, Chip, Text } from "@pterosaurscannotfly/bdesign-react";
import { useState } from "react";
import { ShowcaseCard } from "./card-shell";

const FILTERS = ["全部", "进行中", "已归档"] as const;

export function ActionCard({ className }: { className?: string }) {
  const [filter, setFilter] = useState<string>("全部");
  const [lastAction, setLastAction] = useState("未触发动作");

  return (
    <ShowcaseCard
      slot="action"
      label="动作"
      hint="Button · Badge · Chip"
      href="/docs/components/button"
      linkLabel="Button 文档 →"
      className={className}
    >
      <div className="flex flex-wrap gap-2">
        <Badge tone="success">已完成</Badge>
        <Badge tone="info">进行中</Badge>
        <Badge tone="warning">待确认</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="tonal" size="sm" onClick={() => setLastAction("已保存草稿")}>
          保存草稿
        </Button>
        <Button variant="outlined" size="sm" onClick={() => setLastAction("已准备导出")}>
          导出
        </Button>
        <Button variant="text" size="sm" onClick={() => setLastAction("已取消修改")}>
          取消
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setLastAction("更多动作")}>
          更多
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
            {item}
          </Chip>
        ))}
      </div>

      <Text
        as="p"
        size="body-sm"
        tone="secondary"
        role="status"
        aria-live="polite"
        className="mt-auto"
      >
        {lastAction} · 筛选：{filter}
      </Text>
    </ShowcaseCard>
  );
}
