import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import { DemoPreview } from "@/components/demo-preview";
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          表单
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          用 Field 组装标签、说明与错误。控件只负责输入，关联关系由组件负责。主操作放
          filled，其余动作默认 tonal 或 text。
        </Text>
      </div>

      <DemoPreview name="新建项目" code={newProjectCode} html={newProjectHtml}>
        <NewProjectForm />
      </DemoPreview>

      <DemoPreview name="校验失败" code={validationCode} html={validationHtml}>
        <InvalidEmailForm />
      </DemoPreview>
    </div>
  );
}
