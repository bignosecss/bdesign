import { Field } from "./Field";
import { Input } from "../Input/Input";

export const Basic = () => (
  <Field label="Project name" description={"Shown on the board, 24\u00a0characters max."}>
    <Input placeholder="e.g. Mobile redesign" />
  </Field>
);

export const Required = () => (
  <Field label="Owner" required>
    <Input placeholder="Enter a name" />
  </Field>
);

export const Invalid = () => (
  <Field label="Email" error="Enter a valid email address">
    <Input type="email" defaultValue="not-an-email" />
  </Field>
);
