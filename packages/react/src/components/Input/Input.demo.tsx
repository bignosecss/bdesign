import { Field } from "../Field/Field";
import { Input } from "./Input";

export const Basic = () => (
  <Field className="w-full max-w-sm" label="项目名称">
    <Input placeholder="例如：移动端改版" />
  </Field>
);

export const Sizes = () => (
  <div className="flex w-full max-w-sm flex-col gap-3">
    <Input size="sm" aria-label="小号" placeholder="小号" />
    <Input size="md" aria-label="默认" placeholder="默认" />
  </div>
);

export const Invalid = () => (
  <Field className="w-full max-w-sm" label="邮箱" error="请输入有效的邮箱地址">
    <Input type="email" defaultValue="not-an-email" />
  </Field>
);

export const Disabled = () => (
  <Field className="w-full max-w-sm" label="只读字段">
    <Input disabled defaultValue="不可编辑" />
  </Field>
);
