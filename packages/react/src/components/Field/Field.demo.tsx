import { Field } from "./Field";
import { Input } from "../Input/Input";

export const Basic = () => (
  <Field label="项目名称" description={"用于看板展示，最多 24\u00a0个字。"}>
    <Input placeholder="例如：移动端改版" />
  </Field>
);

export const Required = () => (
  <Field label="负责人" required>
    <Input placeholder="输入姓名" />
  </Field>
);

export const Invalid = () => (
  <Field label="邮箱" error="请输入有效的邮箱地址">
    <Input type="email" defaultValue="not-an-email" />
  </Field>
);
