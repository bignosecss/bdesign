import { Heading } from "@pterosaurscannotfly/bdesign-react";
import { DemoPreview } from "@/components/demo-preview";
import { PageHeader } from "@/components/page-header";
import { InvalidEmailForm, NewProjectForm } from "@/components/pattern-demos/forms.demo";
import { highlight } from "@/lib/highlight";
import { getPatternDemoCode } from "@/lib/pattern-registry";

export const metadata = {
  title: "表单",
  description: "用 Field 组装标签、说明与错误，主操作放 filled，其余动作默认 tonal 或 text。",
};

export default async function FormsPattern() {
  const newProjectCode = getPatternDemoCode("forms", "NewProjectForm");
  const validationCode = getPatternDemoCode("forms", "InvalidEmailForm");
  const [newProjectHtml, validationHtml] = await Promise.all([
    highlight(newProjectCode),
    highlight(validationCode),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/patterns/forms"
        title="表单"
        description="用 Field 组装标签、说明与错误。主操作放 filled，其余动作默认 tonal 或 text。"
      />
      <section className="flex flex-col gap-6">
        <Heading level={2} size="lg">
          示例
        </Heading>
        <div className="flex flex-col gap-10">
          <DemoPreview name="新建项目" code={newProjectCode} html={newProjectHtml}>
            <NewProjectForm />
          </DemoPreview>
          <DemoPreview name="校验失败" code={validationCode} html={validationHtml}>
            <InvalidEmailForm />
          </DemoPreview>
        </div>
      </section>
    </article>
  );
}
