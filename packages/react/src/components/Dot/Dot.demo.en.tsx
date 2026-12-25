import { Dot } from "./Dot";

export const Tones = () => (
  <div className="flex items-center gap-3">
    <Dot />
    <Dot tone="accent" />
    <Dot tone="success" />
    <Dot tone="warning" />
    <Dot tone="info" />
    <Dot tone="error" />
  </div>
);

export const WithLabel = () => <Dot tone="success" label="Online" />;

export const Inline = () => (
  <span className="inline-flex items-center gap-2 text-body-sm text-content-secondary">
    <Dot tone="warning" />
    Waiting for review
  </span>
);
