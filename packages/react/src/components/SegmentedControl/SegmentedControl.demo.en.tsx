"use client";

import { useState } from "react";
import { SegmentedControl } from "./SegmentedControl";

const OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export const Appearance = () => {
  const [theme, setTheme] = useState("system");
  const current = OPTIONS.find((option) => option.value === theme)?.label ?? theme;

  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl
        label="Appearance"
        options={OPTIONS}
        value={theme}
        onValueChange={setTheme}
      />
      <p role="status" className="text-body-sm text-content-secondary">
        Current: {current}
      </p>
    </div>
  );
};
