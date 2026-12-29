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
  const [last, setLast] = useState("Nothing selected");
  return (
    <div className="flex items-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="tonal" />}>More actions</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => setLast("Rename")}>Rename</MenuItem>
          <MenuItem onClick={() => setLast("Copy link")}>Copy link</MenuItem>
          <MenuSeparator />
          <MenuItem onClick={() => setLast("Delete")}>Delete</MenuItem>
        </MenuContent>
      </Menu>
      <span className="text-body-sm text-content-secondary">Last: {last}</span>
    </div>
  );
};

export const Grouped = () => (
  <Menu>
    <MenuTrigger render={<Button variant="outlined" />}>Project settings</MenuTrigger>
    <MenuContent>
      <MenuGroup>
        <MenuGroupLabel>General</MenuGroupLabel>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Archive</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup>
        <MenuGroupLabel>Danger zone</MenuGroupLabel>
        <MenuItem>Delete</MenuItem>
      </MenuGroup>
    </MenuContent>
  </Menu>
);
