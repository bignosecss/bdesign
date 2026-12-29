"use client";

import { Button } from "@bdesign-react/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@bdesign-react/Card";
import { Field } from "@bdesign-react/Field";
import { Input } from "@bdesign-react/Input";
import { Textarea } from "@bdesign-react/Textarea";

export const NewProjectForm = () => (
  <Card className="w-full max-w-xl">
    <CardHeader>
      <CardTitle>新建项目</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-col gap-4">
      <Field label="项目名称" description={"用于看板展示，最多 24\u00a0个字。"} required>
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
);

export const InvalidEmailForm = () => (
  <Card className="w-full max-w-xl">
    <CardHeader>
      <CardTitle>校验失败</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-col gap-4">
      <Field label="邮箱" description="工作邮箱。" error="请输入有效的邮箱地址">
        <Input type="email" defaultValue="not-an-email" />
      </Field>
    </CardContent>
  </Card>
);
