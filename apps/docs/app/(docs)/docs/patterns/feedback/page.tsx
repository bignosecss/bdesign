import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import { DemoPreview } from "@/components/demo-preview";
import { ProjectStatusList } from "@/components/pattern-demos/feedback.demo";
import { highlight } from "@/lib/highlight";
import { getPatternDemoCode } from "@/lib/pattern-registry";

export const metadata = {
  title: "反馈",
  description: "用 Badge、Dot 与状态颜色表达项目状态，颜色永远不是唯一信息。",
};

export default async function FeedbackPattern() {
  const code = getPatternDemoCode("feedback", "ProjectStatusList");
  const statusHtml = await highlight(code);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          反馈
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          Badge 说状态，Dot 说存在，颜色永远不是唯一信息。错误与阻塞用 error，需要留意但没失败用
          warning。
        </Text>
      </div>

      <DemoPreview name="项目状态" code={code} html={statusHtml}>
        <ProjectStatusList />
      </DemoPreview>
    </div>
  );
}
