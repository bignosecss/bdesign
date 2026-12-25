// GENERATED FILE - run `pnpm --filter @pterosaurscannotfly/docs registry` after adding an English pattern demo.
// English pattern demo code when <file>.demo.en.tsx exists; zh code fallback until then.
export type PatternDemoCode = { name: string; code: string };

export const patternDemosEn: Record<string, PatternDemoCode[]> = {
  "feedback": [
    {
      "name": "ProjectStatusList",
      "code": "export const ProjectStatusList = () => {\n  const rows = [\n    { project: \"Mobile redesign\", status: \"In progress\", tone: \"info\" as const },\n    { project: \"Design system\", status: \"Done\", tone: \"success\" as const },\n    { project: \"Data import\", status: \"Needs review\", tone: \"warning\" as const },\n    { project: \"Legacy cleanup\", status: \"Blocked\", tone: \"error\" as const },\n  ];\n\n  return (\n    <Card className=\"max-w-xl\">\n      <CardHeader>\n        <CardTitle>Project status</CardTitle>\n      </CardHeader>\n      <CardContent>\n        <ul className=\"flex flex-col\">\n          {rows.map((row) => (\n            <li\n              key={row.project}\n              className=\"flex items-center justify-between gap-4 border-b border-border-default py-2 last:border-0\"\n            >\n              <span className=\"flex items-center gap-2\">\n                <Dot tone={row.tone} />\n                <Text>{row.project}</Text>\n              </span>\n              <Badge tone={row.tone}>{row.status}</Badge>\n            </li>\n          ))}\n        </ul>\n      </CardContent>\n    </Card>\n  );\n};"
    }
  ],
  "forms": [
    {
      "name": "NewProjectForm",
      "code": "export const NewProjectForm = () => (\n  <Card className=\"max-w-xl\">\n    <CardHeader>\n      <CardTitle>New project</CardTitle>\n    </CardHeader>\n    <CardContent className=\"flex flex-col gap-4\">\n      <Field label=\"Project name\" description=\"Shown on the board, 24 characters max.\" required>\n        <Input placeholder=\"e.g. Mobile redesign\" />\n      </Field>\n      <Field label=\"Owner\" description=\"You can change this later.\">\n        <Input placeholder=\"Enter a name\" />\n      </Field>\n      <Field label=\"Notes\">\n        <Textarea rows={3} placeholder=\"Add more detail…\" />\n      </Field>\n    </CardContent>\n    <CardFooter>\n      <Button variant=\"filled\">Create</Button>\n      <Button variant=\"text\">Cancel</Button>\n    </CardFooter>\n  </Card>\n);"
    },
    {
      "name": "InvalidEmailForm",
      "code": "export const InvalidEmailForm = () => (\n  <Card className=\"max-w-xl\">\n    <CardHeader>\n      <CardTitle>Validation failed</CardTitle>\n    </CardHeader>\n    <CardContent className=\"flex flex-col gap-4\">\n      <Field label=\"Email\" description=\"Work email.\" error=\"Enter a valid email address\">\n        <Input type=\"email\" defaultValue=\"not-an-email\" />\n      </Field>\n    </CardContent>\n  </Card>\n);"
    }
  ]
};

export function getPatternDemoCodeEn(file: string, name: string): string {
  const demo = patternDemosEn[file]?.find((entry) => entry.name === name);
  if (!demo) throw new Error("missing pattern demo: " + file + "/" + name);
  return demo.code;
}
