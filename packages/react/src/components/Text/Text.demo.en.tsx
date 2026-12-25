import { Text } from "./Text";

export const Tones = () => (
  <div className="flex flex-col gap-2">
    <Text>Primary body copy that carries actionable information.</Text>
    <Text tone="secondary">Secondary supporting copy that explains the body above.</Text>
    <Text tone="tertiary">Skippable metadata, such as a timestamp.</Text>
  </div>
);

export const Sizes = () => (
  <div className="flex flex-col gap-2">
    <Text size="body-lg">body-lg 16/24</Text>
    <Text size="body-md">body-md 14/20</Text>
    <Text size="body-sm">body-sm 12/16</Text>
  </div>
);

export const Paragraph = () => (
  <Text as="p" tone="secondary">
    Text chooses its element with <code>as</code> and expresses hierarchy with <code>tone</code>; it
    accepts no font-size or colour props.
  </Text>
);
