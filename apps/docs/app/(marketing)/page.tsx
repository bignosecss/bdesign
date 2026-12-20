import { Button, Heading, Text } from "@bignosecss/bdesign-react";
import Link from "next/link";

export const metadata = {
  title: { absolute: "bdesign — 一套能自我验证的设计系统" },
};

export default function MarketingHomePage() {
  return (
    <section className="flex flex-col gap-5 pt-8">
      <Heading level={1} size="lg">
        一套能自我验证的设计系统
      </Heading>
      <Text size="body-lg" tone="secondary" className="max-w-2xl">
        bdesign 把颜色、字体、间距、圆角、阴影和动效收进一个事实源，把组件收成语义 API，
        再用一条命令证明它们没有漂移。
      </Text>
      <div>
        <Button asChild variant="filled">
          <Link href="/docs">阅读文档</Link>
        </Button>
      </div>
    </section>
  );
}
