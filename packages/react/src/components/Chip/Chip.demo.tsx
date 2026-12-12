"use client";

import { useState } from "react";
import { Chip } from "./Chip";

export const Selectable = () => {
  const [selected, setSelected] = useState(true);
  return (
    <Chip selected={selected} onClick={() => setSelected((value) => !value)}>
      已完成
    </Chip>
  );
};

export const FilterRow = () => {
  const [active, setActive] = useState<string[]>(["进行中"]);
  const options = ["全部", "进行中", "已归档"];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Chip
          key={option}
          selected={active.includes(option)}
          onClick={() =>
            setActive((current) =>
              current.includes(option)
                ? current.filter((value) => value !== option)
                : [...current, option],
            )
          }
        >
          {option}
        </Chip>
      ))}
    </div>
  );
};

export const Removable = () => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <Chip selected onRemove={() => setVisible(false)} removeLabel="移除“设计评审”">
      设计评审
    </Chip>
  );
};
