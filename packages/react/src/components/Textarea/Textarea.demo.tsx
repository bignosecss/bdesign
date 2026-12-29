import { Field } from "../Field/Field";
import { Textarea } from "./Textarea";

export const Basic = () => (
  <Field className="w-full max-w-sm" label="备注" description={"最多 500\u00a0字。"}>
    <Textarea rows={4} placeholder="补充说明…" />
  </Field>
);

export const Invalid = () => (
  <Field className="w-full max-w-sm" label="备注" error="内容超出长度限制">
    <Textarea rows={3} defaultValue="这是一段超出限制的说明。" />
  </Field>
);
