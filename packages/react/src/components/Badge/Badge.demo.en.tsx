import { Badge } from "./Badge";

export const Tones = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Badge>Default</Badge>
    <Badge tone="accent">Brand</Badge>
    <Badge tone="success">Done</Badge>
    <Badge tone="warning">Needs review</Badge>
    <Badge tone="info">Info</Badge>
    <Badge tone="error">Blocked</Badge>
  </div>
);

export const Sizes = () => (
  <div className="flex items-center gap-2">
    <Badge size="sm">Small</Badge>
    <Badge size="md">Default</Badge>
  </div>
);
