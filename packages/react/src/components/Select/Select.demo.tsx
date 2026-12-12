"use client";

import { useState } from "react";
import { Field } from "../Field/Field";
import { Select } from "./Select";

export const Basic = () => (
  <div className="w-64">
    <Select defaultValue="todo">
      <Select.Trigger aria-label="状态" />
      <Select.Content>
        <Select.Item value="todo">
          <Select.ItemText>待办</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
        <Select.Item value="doing">
          <Select.ItemText>进行中</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
        <Select.Item value="done">
          <Select.ItemText>已完成</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
      </Select.Content>
    </Select>
  </div>
);

export const InField = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="w-64">
      <Field label="优先级" description="决定任务在列表中的顺序。">
        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>
          <Select.Trigger placeholder="选择优先级" />
          <Select.Content>
            <Select.Item value="high">
              <Select.ItemText>高</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
            <Select.Item value="medium">
              <Select.ItemText>中</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
            <Select.Item value="low">
              <Select.ItemText>低</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
          </Select.Content>
        </Select>
      </Field>
      <p className="mt-2 text-body-sm text-content-secondary">当前值：{value ?? "未选择"}</p>
    </div>
  );
};
