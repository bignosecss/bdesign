import { Field } from "../Field/Field";
import { Textarea } from "./Textarea";

export const Basic = () => (
  <Field className="w-full max-w-sm" label="Notes" description={"500\u00a0characters max."}>
    <Textarea rows={4} placeholder="Add more detail…" />
  </Field>
);

export const Invalid = () => (
  <Field className="w-full max-w-sm" label="Notes" error="Content exceeds the length limit">
    <Textarea rows={3} defaultValue="This note is over the limit." />
  </Field>
);
