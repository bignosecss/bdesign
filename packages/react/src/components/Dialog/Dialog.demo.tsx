"use client";

import { Button } from "../Button/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "./Dialog";

export const Basic = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="tonal" />}>打开对话框</DialogTrigger>
    <DialogContent>
      <DialogTitle>关于 bdesign</DialogTitle>
      <DialogDescription>
        bdesign 把 token、组件契约和文档放在同一个仓库里，并用一条命令验证它们没有漂移。
      </DialogDescription>
      <DialogFooter>
        <DialogClose render={<Button variant="text" />}>关闭</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export const Destructive = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="text" />}>删除项目</DialogTrigger>
    <DialogContent>
      <DialogTitle>确认删除？</DialogTitle>
      <DialogDescription>此操作不可撤销，项目内的任务会一并删除。</DialogDescription>
      <DialogFooter>
        <DialogClose render={<Button variant="text" />}>取消</DialogClose>
        <Button variant="filled">删除</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
