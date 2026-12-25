// GENERATED FILE - run `pnpm --filter @pterosaurscannotfly/docs registry` after adding an English pattern demo.
// English pattern demo code when <file>.demo.en.tsx exists; zh code fallback until then.
export type PatternDemoCode = { name: string; code: string };

export const patternDemosEn: Record<string, PatternDemoCode[]> = {
  "feedback": [
    {
      "name": "ProjectStatusList",
      "code": "export const ProjectStatusList = () => {\n  const rows = [\n    { project: \"移动端改版\", status: \"进行中\", tone: \"info\" as const },\n    { project: \"设计系统\", status: \"已完成\", tone: \"success\" as const },\n    { project: \"数据导入\", status: \"待确认\", tone: \"warning\" as const },\n    { project: \"旧版清理\", status: \"阻塞\", tone: \"error\" as const },\n  ];\n\n  return (\n    <Card className=\"max-w-xl\">\n      <CardHeader>\n        <CardTitle>项目状态</CardTitle>\n      </CardHeader>\n      <CardContent>\n        <ul className=\"flex flex-col\">\n          {rows.map((row) => (\n            <li\n              key={row.project}\n              className=\"flex items-center justify-between gap-4 border-b border-border-default py-2 last:border-0\"\n            >\n              <span className=\"flex items-center gap-2\">\n                <Dot tone={row.tone} />\n                <Text>{row.project}</Text>\n              </span>\n              <Badge tone={row.tone}>{row.status}</Badge>\n            </li>\n          ))}\n        </ul>\n      </CardContent>\n    </Card>\n  );\n};"
    }
  ],
  "forms": [
    {
      "name": "NewProjectForm",
      "code": "export const NewProjectForm = () => (\n  <Card className=\"max-w-xl\">\n    <CardHeader>\n      <CardTitle>新建项目</CardTitle>\n    </CardHeader>\n    <CardContent className=\"flex flex-col gap-4\">\n      <Field label=\"项目名称\" description=\"用于看板展示，最多 24 个字。\" required>\n        <Input placeholder=\"例如：移动端改版\" />\n      </Field>\n      <Field label=\"负责人\" description=\"可以稍后修改。\">\n        <Input placeholder=\"输入姓名\" />\n      </Field>\n      <Field label=\"备注\">\n        <Textarea rows={3} placeholder=\"补充说明…\" />\n      </Field>\n    </CardContent>\n    <CardFooter>\n      <Button variant=\"filled\">创建</Button>\n      <Button variant=\"text\">取消</Button>\n    </CardFooter>\n  </Card>\n);"
    },
    {
      "name": "InvalidEmailForm",
      "code": "export const InvalidEmailForm = () => (\n  <Card className=\"max-w-xl\">\n    <CardHeader>\n      <CardTitle>校验失败</CardTitle>\n    </CardHeader>\n    <CardContent className=\"flex flex-col gap-4\">\n      <Field label=\"邮箱\" description=\"工作邮箱。\" error=\"请输入有效的邮箱地址\">\n        <Input type=\"email\" defaultValue=\"not-an-email\" />\n      </Field>\n    </CardContent>\n  </Card>\n);"
    }
  ]
};

export function getPatternDemoCodeEn(file: string, name: string): string {
  const demo = patternDemosEn[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
