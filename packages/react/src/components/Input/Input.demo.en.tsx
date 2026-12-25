import { Field } from "../Field/Field";
import { Input } from "./Input";

export const Basic = () => (
  <Field label="Project name">
    <Input placeholder="e.g. Mobile redesign" />
  </Field>
);

export const Sizes = () => (
  <div className="flex flex-col gap-3">
    <Input size="sm" aria-label="Small" placeholder="Small" />
    <Input size="md" aria-label="Default" placeholder="Default" />
  </div>
);

export const Invalid = () => (
  <Field label="Email" error="Enter a valid email address">
    <Input type="email" defaultValue="not-an-email" />
  </Field>
);

export const Disabled = () => (
  <Field label="Read-only field">
    <Input disabled defaultValue="Not editable" />
  </Field>
);
