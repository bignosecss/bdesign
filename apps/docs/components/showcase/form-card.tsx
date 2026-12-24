"use client";

import { Field, Input, Select, Textarea } from "@pterosaurscannotfly/bdesign-react";
import { useState } from "react";
import { ShowcaseCard } from "./card-shell";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PRIORITIES = ["紧急", "高", "中", "低", "稍后"] as const;

export function FormCard({ className }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [priority, setPriority] = useState<string | null>("中");

  let error: string | undefined;
  if (touched && !EMAIL_PATTERN.test(email.trim())) {
    error = email.trim().length === 0 ? "请输入邮箱地址" : "请输入有效的邮箱地址";
  }

  return (
    <ShowcaseCard
      slot="form"
      label="表单"
      hint="Field · Input · Select · Textarea"
      href="/docs/components/field"
      linkLabel="Field 文档 →"
      className={className}
    >
      <Field label="工作邮箱" description="用于接收通知。" error={error} id="showcase-email">
        <Input
          type="email"
          value={email}
          placeholder="name@example.com"
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => setTouched(true)}
        />
      </Field>

      <Field label="优先级" description="决定任务在列表中的顺序。" id="showcase-priority">
        <Select value={priority} onValueChange={(next) => setPriority(next as string | null)}>
          <Select.Trigger
            id="showcase-priority"
            aria-label="优先级"
            aria-describedby="showcase-priority-description"
            placeholder="选择优先级"
          />
          <Select.Content>
            {PRIORITIES.map((item) => (
              <Select.Item key={item} value={item}>
                <Select.ItemText>{item}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </Field>

      <Field label="备注">
        <Textarea size="sm" rows={2} placeholder="补充说明…" />
      </Field>
    </ShowcaseCard>
  );
}
