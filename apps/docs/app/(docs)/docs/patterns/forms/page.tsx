import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  Heading,
  Input,
  Text,
  Textarea,
} from "@bignosecss/bdesign-react";

export const metadata = { title: "表单" };

export default function FormsPattern() {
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

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>新建项目</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="项目名称" description="用于看板展示，最多 24 个字。" required>
            <Input placeholder="例如：移动端改版" />
          </Field>
          <Field label="负责人" description="可以稍后修改。">
            <Input placeholder="输入姓名" />
          </Field>
          <Field label="备注">
            <Textarea rows={3} placeholder="补充说明…" />
          </Field>
        </CardContent>
        <CardFooter>
          <Button variant="filled">创建</Button>
          <Button variant="text">取消</Button>
        </CardFooter>
      </Card>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>校验失败</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="邮箱" description="工作邮箱。" error="请输入有效的邮箱地址">
            <Input type="email" defaultValue="not-an-email" />
          </Field>
        </CardContent>
      </Card>
    </div>
  );
}
