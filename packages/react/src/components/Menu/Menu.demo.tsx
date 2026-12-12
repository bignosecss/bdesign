"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { Menu } from "./Menu";

export const Basic = () => {
  const [last, setLast] = useState("未选择");
  return (
    <div className="flex items-center gap-3">
      <Menu>
        <Menu.Trigger asChild>
          <Button variant="tonal">更多操作</Button>
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Item onClick={() => setLast("重命名")}>重命名</Menu.Item>
          <Menu.Item onClick={() => setLast("复制链接")}>复制链接</Menu.Item>
          <Menu.Separator />
          <Menu.Item onClick={() => setLast("删除")}>删除</Menu.Item>
        </Menu.Content>
      </Menu>
      <span className="text-body-sm text-content-secondary">上次：{last}</span>
    </div>
  );
};

export const Grouped = () => (
  <Menu>
    <Menu.Trigger asChild>
      <Button variant="outlined">项目设置</Button>
    </Menu.Trigger>
    <Menu.Content>
      <Menu.Group>
        <Menu.GroupLabel>常规</Menu.GroupLabel>
        <Menu.Item>重命名</Menu.Item>
        <Menu.Item>归档</Menu.Item>
      </Menu.Group>
      <Menu.Separator />
      <Menu.Group>
        <Menu.GroupLabel>危险操作</Menu.GroupLabel>
        <Menu.Item>删除</Menu.Item>
      </Menu.Group>
    </Menu.Content>
  </Menu>
);
