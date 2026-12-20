"use client";

import { Button, Dialog, Menu, Text, Toast } from "@bignosecss/bdesign-react";
import { useState } from "react";
import { ShowcaseCard } from "./card-shell";

function ToastButton() {
  const toast = Toast.useToast();
  return (
    <Button
      variant="outlined"
      size="sm"
      onClick={() => toast.add({ title: "已保存", description: "项目设置已更新。" })}
    >
      显示通知
    </Button>
  );
}

export function OverlayCard({ className }: { className?: string }) {
  const [last, setLast] = useState("未选择");

  return (
    <ShowcaseCard
      slot="overlay"
      label="浮层"
      hint="Dialog · Toast · Menu"
      href="/docs/components/dialog"
      linkAriaLabel="查看 Dialog 组件文档"
      className={className}
    >
      <Toast.Provider>
        <div className="flex flex-wrap items-center gap-2">
          <Dialog>
            <Dialog.Trigger asChild>
              <Button variant="tonal" size="sm">
                打开对话框
              </Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>关于 bdesign</Dialog.Title>
              <Dialog.Description>
                bdesign 把 token、组件契约和文档放在同一个仓库里，并用一条命令验证它们没有漂移。
              </Dialog.Description>
              <Dialog.Footer>
                <Dialog.Close asChild>
                  <Button variant="text">关闭</Button>
                </Dialog.Close>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog>
          <ToastButton />
          <Menu>
            <Menu.Trigger asChild>
              <Button variant="ghost" size="sm">
                更多操作
              </Button>
            </Menu.Trigger>
            <Menu.Content>
              <Menu.Item onClick={() => setLast("重命名")}>重命名</Menu.Item>
              <Menu.Item onClick={() => setLast("复制链接")}>复制链接</Menu.Item>
              <Menu.Separator />
              <Menu.Item onClick={() => setLast("删除")}>删除</Menu.Item>
            </Menu.Content>
          </Menu>
        </div>

        <Text as="p" size="body-sm" tone="secondary" className="mt-auto">
          菜单上次选择：{last}
        </Text>
      </Toast.Provider>
    </ShowcaseCard>
  );
}
