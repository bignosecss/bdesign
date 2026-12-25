"use client";

import { useState } from "react";
import { Field } from "../Field/Field";
import { Select } from "./Select";

export const Basic = () => (
  <div className="w-64">
    <Select defaultValue="todo">
      <Select.Trigger aria-label="Status" />
      <Select.Content>
        <Select.Item value="todo">
          <Select.ItemText>To do</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
        <Select.Item value="doing">
          <Select.ItemText>In progress</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
        <Select.Item value="done">
          <Select.ItemText>Done</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
      </Select.Content>
    </Select>
  </div>
);

export const InField = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="w-64">
      <Field label="Priority" description="Controls the order of tasks in the list.">
        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>
          <Select.Trigger placeholder="Select priority" />
          <Select.Content>
            <Select.Item value="high">
              <Select.ItemText>High</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
            <Select.Item value="medium">
              <Select.ItemText>Medium</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
            <Select.Item value="low">
              <Select.ItemText>Low</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
          </Select.Content>
        </Select>
      </Field>
      <p className="mt-2 text-body-sm text-content-secondary">
        Current value: {value ?? "Not selected"}
      </p>
    </div>
  );
};
