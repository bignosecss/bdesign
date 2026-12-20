// GENERATED FILE - run `pnpm --filter @bignosecss/docs registry` after changing pattern demos.
export type PatternDemoCode = { name: string; code: string };

export const patternDemos: Record<string, PatternDemoCode[]> = {
  "ai-chat": [
    {
      "name": "QuestionPromptDemo",
      "code": "export const QuestionPromptDemo = () => {\n  const questions: AskUserQuestionItem[] = [\n    {\n      id: \"direction\",\n      header: \"Direction\",\n      question: \"Which direction should the launch post lead with?\",\n      detail: \"I compared the top cited videos with the questions buyers ask.\",\n      options: [\n        {\n          label: \"Battery life in cold weather\",\n          description: \"About 40% of buyer questions; every source agrees on the mechanism.\",\n          recommended: true,\n        },\n        {\n          label: \"Charging speed and habits\",\n          description: \"High search volume, but the evidence is thinner.\",\n        },\n        {\n          label: \"Repair cost and longevity\",\n          description: \"A smaller audience that stays loyal.\",\n        },\n      ],\n      customPlaceholder: \"Other direction…\",\n    },\n    {\n      id: \"proof\",\n      header: \"Proof\",\n      question: \"Which proof points should the post include?\",\n      detail: \"Select all that apply, or add one of your own.\",\n      multiSelect: true,\n      options: [\n        { label: \"Cold-weather range test\", description: \"One chart with the measured drop.\" },\n        { label: \"Buyer checklist\", description: \"Five questions to ask before buying.\" },\n        { label: \"Charging habits\", description: \"When and how often to top up.\" },\n      ],\n      customPlaceholder: \"Other proof point…\",\n    },\n  ];\n  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);\n\n  const formatAnswer = (answer: AskUserQuestionAnswer) => {\n    if (answer.skipped) return \"Skipped\";\n    const parts = [...answer.selected, ...(answer.custom ? [`Other: ${answer.custom}`] : [])];\n    return parts.length > 0 ? parts.join(\", \") : \"No answer\";\n  };\n\n  if (answers) {\n    return (\n      <Card className=\"flex w-full max-w-md flex-col gap-3 p-4\">\n        <div className=\"flex flex-col gap-0.5\">\n          <Text as=\"p\" size=\"label-md\">\n            Answers sent\n          </Text>\n          <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n            The agent receives one batch with both questions.\n          </Text>\n        </div>\n        <ul className=\"flex flex-col gap-1.5\">\n          {answers.map((answer) => (\n            <li key={answer.id} className=\"flex gap-2 text-body-sm\">\n              <span className=\"w-16 shrink-0 font-mono text-caption text-content-secondary\">\n                {answer.id}\n              </span>\n              <span className=\"min-w-0 text-content-primary\">{formatAnswer(answer)}</span>\n            </li>\n          ))}\n        </ul>\n        <Button\n          variant=\"outlined\"\n          size=\"sm\"\n          className=\"self-start\"\n          onClick={() => setAnswers(null)}\n        >\n          Ask again\n        </Button>\n      </Card>\n    );\n  }\n\n  return (\n    <AskUserQuestion label=\"Launch post questions\" questions={questions} onSubmit={setAnswers} />\n  );\n};"
    }
  ],
  "feedback": [
    {
      "name": "ProjectStatusList",
      "code": "export const ProjectStatusList = () => {\n  const rows = [\n    { project: \"移动端改版\", status: \"进行中\", tone: \"info\" as const },\n    { project: \"设计系统\", status: \"已完成\", tone: \"success\" as const },\n    { project: \"数据导入\", status: \"待确认\", tone: \"warning\" as const },\n    { project: \"旧版清理\", status: \"阻塞\", tone: \"error\" as const },\n  ];\n\n  return (\n    <Card className=\"max-w-xl\">\n      <CardHeader>\n        <CardTitle>项目状态</CardTitle>\n      </CardHeader>\n      <CardContent>\n        <ul className=\"flex flex-col\">\n          {rows.map((row) => (\n            <li\n              key={row.project}\n              className=\"flex items-center justify-between gap-4 border-b border-border-default py-2 last:border-0\"\n            >\n              <span className=\"flex items-center gap-2\">\n                <Dot tone={row.tone} label={row.status} />\n                <Text>{row.project}</Text>\n              </span>\n              <Badge tone={row.tone}>{row.status}</Badge>\n            </li>\n          ))}\n        </ul>\n      </CardContent>\n    </Card>\n  );\n};"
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

export function getPatternDemoCode(file: string, name: string): string {
  const demo = patternDemos[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
