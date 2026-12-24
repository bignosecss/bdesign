import { Heading } from "@pterosaurscannotfly/bdesign-react";
import { DemoPreview } from "@/components/demo-preview";
import { PageHeader } from "@/components/page-header";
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
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/patterns/feedback"
        title="反馈"
        description="Badge 说状态，Dot 说存在；颜色永远不是唯一信息。错误用 error，需要留意但没失败用 warning。"
      />
      <section className="flex flex-col gap-6">
        <Heading level={2} size="lg">
          示例
        </Heading>
        <DemoPreview name="项目状态" code={code} html={statusHtml}>
          <ProjectStatusList />
        </DemoPreview>
      </section>
    </article>
  );
}
