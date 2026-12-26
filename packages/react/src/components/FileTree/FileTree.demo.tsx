"use client";

import { useState } from "react";
import { FileTree, type FileTreeItem } from "./FileTree";

const FILES: FileTreeItem[] = [
  { id: "app", path: "src/app.tsx", status: "modified", meta: "+12 −4" },
  { id: "chat", path: "src/components/chat.tsx", status: "modified", meta: "+8 −2" },
  { id: "diff", path: "src/components/diff.tsx", status: "added", meta: "+46" },
  { id: "old", path: "src/lib/old-parser.ts", status: "removed", meta: "−31" },
  { id: "readme", path: "README.md", status: "renamed", meta: "→ docs/README.md" },
];

export const ChangedFiles = () => {
  const [selected, setSelected] = useState("chat");
  return (
    <div className="w-full max-w-md">
      <FileTree
        label="改动文件"
        labels={{ added: "新增", modified: "修改", removed: "删除", renamed: "重命名" }}
        items={FILES}
        selectedId={selected}
        onSelect={setSelected}
      />
    </div>
  );
};
