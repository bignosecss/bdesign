import { Text } from "./Text";

export const Tones = () => (
  <div className="flex flex-col gap-2">
    <Text>主要正文，承载可操作的信息。</Text>
    <Text tone="secondary">次要说明，解释上面的正文。</Text>
    <Text tone="tertiary">可跳过的元数据，例如时间戳。</Text>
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
    Text 通过 <code>as</code> 选择元素，通过 <code>tone</code> 表达层级，不接受字号或颜色 props。
  </Text>
);
