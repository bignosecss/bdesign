"use client";

import { useState } from "react";
import { Field } from "../Field/Field";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from "./Select";

export const Basic = () => (
  <div className="w-64">
    <Select defaultValue="todo">
      <SelectTrigger aria-label="状态" />
      <SelectContent>
        <SelectItem value="todo">
          <SelectItemText>待办</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
        <SelectItem value="doing">
          <SelectItemText>进行中</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
        <SelectItem value="done">
          <SelectItemText>已完成</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
);

export const InField = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="w-64">
      <Field label="优先级" description="决定任务在列表中的顺序。">
        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>
          <SelectTrigger placeholder="选择优先级" />
          <SelectContent>
            <SelectItem value="high">
              <SelectItemText>高</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
            <SelectItem value="medium">
              <SelectItemText>中</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
            <SelectItem value="low">
              <SelectItemText>低</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <p className="mt-2 text-body-sm text-content-secondary">当前值：{value ?? "未选择"}</p>
    </div>
  );
};
