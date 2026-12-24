"use client";

import { Button } from "../Button/Button";
import { Dialog } from "./Dialog";

export const Basic = () => (
  <Dialog>
    <Dialog.Trigger render={<Button variant="tonal" />}>打开对话框</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>关于 bdesign</Dialog.Title>
      <Dialog.Description>
        bdesign 把 token、组件契约和文档放在同一个仓库里，并用一条命令验证它们没有漂移。
      </Dialog.Description>
      <Dialog.Footer>
        <Dialog.Close render={<Button variant="text" />}>关闭</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);

export const Destructive = () => (
  <Dialog>
    <Dialog.Trigger render={<Button variant="text" />}>删除项目</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>确认删除？</Dialog.Title>
      <Dialog.Description>此操作不可撤销，项目内的任务会一并删除。</Dialog.Description>
      <Dialog.Footer>
        <Dialog.Close render={<Button variant="text" />}>取消</Dialog.Close>
        <Button variant="filled">删除</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);
