import { Heading } from "./Heading";

export const Levels = () => (
  <div className="flex flex-col gap-2">
    <Heading level={1} size="lg">
      Page title
    </Heading>
    <Heading level={2}>Section title</Heading>
    <Heading level={3} size="sm">
      Subsection title
    </Heading>
  </div>
);

export const Sizes = () => (
  <div className="flex flex-col gap-2">
    <Heading level={2} size="display">
      48/56
    </Heading>
    <Heading level={2} size="xl">
      32/40
    </Heading>
    <Heading level={2} size="lg">
      24/32
    </Heading>
    <Heading level={2} size="md">
      18/28
    </Heading>
    <Heading level={2} size="sm">
      16/24
    </Heading>
  </div>
);
