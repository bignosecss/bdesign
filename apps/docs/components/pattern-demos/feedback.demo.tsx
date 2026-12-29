"use client";

import { Badge } from "@bdesign-react/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@bdesign-react/Card";
import { Dot } from "@bdesign-react/Dot";
import { Text } from "@bdesign-react/Text";

export const ProjectStatusList = () => {
  const rows = [
    { project: "移动端改版", status: "进行中", tone: "info" as const },
    { project: "设计系统", status: "已完成", tone: "success" as const },
    { project: "数据导入", status: "待确认", tone: "warning" as const },
    { project: "旧版清理", status: "阻塞", tone: "error" as const },
  ];

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>项目状态</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col">
          {rows.map((row) => (
            <li
              key={row.project}
              className="flex items-center justify-between gap-4 border-b border-border-default py-2 last:border-0"
            >
              <span className="flex items-center gap-2">
                <Dot tone={row.tone} />
                <Text>{row.project}</Text>
              </span>
              <Badge tone={row.tone}>{row.status}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
