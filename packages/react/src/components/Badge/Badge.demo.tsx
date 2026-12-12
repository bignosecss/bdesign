import { Badge } from "./Badge";

export const Tones = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Badge>默认</Badge>
    <Badge tone="accent">品牌</Badge>
    <Badge tone="success">已完成</Badge>
    <Badge tone="warning">待确认</Badge>
    <Badge tone="info">提示</Badge>
    <Badge tone="error">阻塞</Badge>
  </div>
);

export const Sizes = () => (
  <div className="flex items-center gap-2">
    <Badge size="sm">小号</Badge>
    <Badge size="md">默认</Badge>
  </div>
);
