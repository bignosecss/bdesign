import { Button } from "./Button";

export const Filled = () => <Button variant="filled">保存</Button>;

export const Variants = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button variant="filled">保存</Button>
    <Button variant="tonal">预览</Button>
    <Button variant="text">取消</Button>
    <Button variant="outlined">导出</Button>
    <Button variant="ghost">更多</Button>
  </div>
);

export const Sizes = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button size="xs">行内</Button>
    <Button size="sm">小</Button>
    <Button size="md">默认</Button>
    <Button size="lg">大</Button>
  </div>
);

export const AsLink = () => (
  <Button asChild variant="text">
    <a href="/settings">打开配置</a>
  </Button>
);

export const Disabled = () => <Button disabled>不可用</Button>;
