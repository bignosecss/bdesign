import { Field } from "../Field/Field";
import { Input } from "./Input";

export const Basic = () => (
  <Field className="w-full max-w-sm" label="Project name">
    <Input placeholder="e.g. Mobile redesign" />
  </Field>
);

export const Sizes = () => (
  <div className="flex w-full max-w-sm flex-col gap-3">
    <Input size="sm" aria-label="Small" placeholder="Small" />
    <Input size="md" aria-label="Default" placeholder="Default" />
  </div>
);

export const Invalid = () => (
  <Field className="w-full max-w-sm" label="Email" error="Enter a valid email address">
    <Input type="email" defaultValue="not-an-email" />
  </Field>
);

export const Disabled = () => (
  <Field className="w-full max-w-sm" label="Read-only field">
    <Input disabled defaultValue="Not editable" />
  </Field>
);
