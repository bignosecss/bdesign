import { Button, Heading, Text } from "@bignosecss/bdesign-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { releaseVersion } from "@/lib/release";

export const metadata: Metadata = {
  title: "页面不存在",
  description: "找不到请求的页面；可以回到文档或首页继续浏览。",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader version={releaseVersion} />
      <main
        id="content"
        tabIndex={-1}
        className="relative isolate mx-auto flex w-full max-w-[var(--spacing-page-max-width)] flex-1 flex-col justify-center gap-5 px-5 py-20"
      >
        <div
          aria-hidden="true"
          className="bd-paper-grid pointer-events-none absolute inset-0 -z-10"
        />
        <p className="font-mono text-caption text-accent-text">404</p>
        <Heading level={1} size="xl">
          这个页面不存在
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-xl">
          链接可能已经移动，或地址里有拼写错误。旧版组件、基础、模式与资源链接会跳到 /docs/
          下的新地址。
        </Text>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="filled">
            <Link href="/docs">回到文档</Link>
          </Button>
          <Button asChild variant="tonal">
            <Link href="/">返回首页</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
