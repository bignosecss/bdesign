"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { Menu } from "./Menu";

export const Basic = () => {
  const [last, setLast] = useState("Nothing selected");
  return (
    <div className="flex items-center gap-3">
      <Menu>
        <Menu.Trigger render={<Button variant="tonal" />}>More actions</Menu.Trigger>
        <Menu.Content>
          <Menu.Item onClick={() => setLast("Rename")}>Rename</Menu.Item>
          <Menu.Item onClick={() => setLast("Copy link")}>Copy link</Menu.Item>
          <Menu.Separator />
          <Menu.Item onClick={() => setLast("Delete")}>Delete</Menu.Item>
        </Menu.Content>
      </Menu>
      <span className="text-body-sm text-content-secondary">Last: {last}</span>
    </div>
  );
};

export const Grouped = () => (
  <Menu>
    <Menu.Trigger render={<Button variant="outlined" />}>Project settings</Menu.Trigger>
    <Menu.Content>
      <Menu.Group>
        <Menu.GroupLabel>General</Menu.GroupLabel>
        <Menu.Item>Rename</Menu.Item>
        <Menu.Item>Archive</Menu.Item>
      </Menu.Group>
      <Menu.Separator />
      <Menu.Group>
        <Menu.GroupLabel>Danger zone</Menu.GroupLabel>
        <Menu.Item>Delete</Menu.Item>
      </Menu.Group>
    </Menu.Content>
  </Menu>
);
