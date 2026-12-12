import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dot,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";

export const metadata = { title: "反馈" };

const rows = [
  { project: "移动端改版", status: "进行中", tone: "info" as const },
  { project: "设计系统", status: "已完成", tone: "success" as const },
  { project: "数据导入", status: "待确认", tone: "warning" as const },
  { project: "旧版清理", status: "阻塞", tone: "error" as const },
];

export default function FeedbackPattern() {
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

      <Card className="max-w-xl">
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
                  <Dot tone={row.tone} label={row.status} />
                  <Text>{row.project}</Text>
                </span>
                <Badge tone={row.tone}>{row.status}</Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
