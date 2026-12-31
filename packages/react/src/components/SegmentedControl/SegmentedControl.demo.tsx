"use client";

import { useState } from "react";
import { SegmentedControl } from "./SegmentedControl";

const OPTIONS = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

export const Appearance = () => {
  const [theme, setTheme] = useState("system");
  const current = OPTIONS.find((option) => option.value === theme)?.label ?? theme;

  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl label="外观" options={OPTIONS} value={theme} onValueChange={setTheme} />
      <p role="status" className="text-body-sm text-content-secondary">
        当前：{current}
      </p>
    </div>
  );
};
