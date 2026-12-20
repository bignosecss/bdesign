import { Heading, Text } from "@bignosecss/bdesign-react";

export const metadata = { title: "快速开始" };

export default function GettingStartedPage() {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={1} size="lg">
        快速开始
      </Heading>
      <Text tone="secondary">安装、导入与验证 bdesign 的步骤。</Text>
    </div>
  );
}
