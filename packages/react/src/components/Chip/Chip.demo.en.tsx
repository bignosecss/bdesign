"use client";

import { useState } from "react";
import { Chip } from "./Chip";

export const Selectable = () => {
  const [selected, setSelected] = useState(true);
  return (
    <Chip selected={selected} onClick={() => setSelected((value) => !value)}>
      Done
    </Chip>
  );
};

export const FilterRow = () => {
  const [active, setActive] = useState<string[]>(["In progress"]);
  const options = ["All", "In progress", "Archived"];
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
    <Chip selected onRemove={() => setVisible(false)} removeLabel="Remove Design review">
      Design review
    </Chip>
  );
};
