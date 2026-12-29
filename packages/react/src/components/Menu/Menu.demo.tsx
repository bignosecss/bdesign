"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
} from "./Menu";

export const Basic = () => {
  const [last, setLast] = useState("未选择");
  return (
    <div className="flex items-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="tonal" />}>更多操作</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => setLast("重命名")}>重命名</MenuItem>
          <MenuItem onClick={() => setLast("复制链接")}>复制链接</MenuItem>
          <MenuSeparator />
          <MenuItem onClick={() => setLast("删除")}>删除</MenuItem>
        </MenuContent>
      </Menu>
      <span className="text-body-sm text-content-secondary">上次：{last}</span>
    </div>
  );
};

export const Grouped = () => (
  <Menu>
    <MenuTrigger render={<Button variant="outlined" />}>项目设置</MenuTrigger>
    <MenuContent>
      <MenuGroup>
        <MenuGroupLabel>常规</MenuGroupLabel>
        <MenuItem>重命名</MenuItem>
        <MenuItem>归档</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup>
        <MenuGroupLabel>危险操作</MenuGroupLabel>
        <MenuItem>删除</MenuItem>
      </MenuGroup>
    </MenuContent>
  </Menu>
);
