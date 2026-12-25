import { Button } from "./Button";

export const Filled = () => <Button variant="filled">Save</Button>;

export const Variants = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button variant="filled">Save</Button>
    <Button variant="tonal">Preview</Button>
    <Button variant="text">Cancel</Button>
    <Button variant="outlined">Export</Button>
    <Button variant="ghost">More</Button>
  </div>
);

export const Sizes = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button size="xs">Inline</Button>
    <Button size="sm">Small</Button>
    <Button size="md">Default</Button>
    <Button size="lg">Large</Button>
  </div>
);

export const AsLink = () => (
  <Button render={<a href="/settings" />} variant="text">
    Open settings
  </Button>
);

export const Disabled = () => <Button disabled>Disabled</Button>;
