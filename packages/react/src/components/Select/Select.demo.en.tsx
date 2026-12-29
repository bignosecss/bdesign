"use client";

import { useState } from "react";
import { Field } from "../Field/Field";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from "./Select";

export const Basic = () => (
  <div className="w-64">
    <Select defaultValue="todo">
      <SelectTrigger aria-label="Status" />
      <SelectContent>
        <SelectItem value="todo">
          <SelectItemText>To do</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
        <SelectItem value="doing">
          <SelectItemText>In progress</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
        <SelectItem value="done">
          <SelectItemText>Done</SelectItemText>
          <SelectItemIndicator />
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
);

export const InField = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="w-64">
      <Field label="Priority" description="Controls the order of tasks in the list.">
        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>
          <SelectTrigger placeholder="Select priority" />
          <SelectContent>
            <SelectItem value="high">
              <SelectItemText>High</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
            <SelectItem value="medium">
              <SelectItemText>Medium</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
            <SelectItem value="low">
              <SelectItemText>Low</SelectItemText>
              <SelectItemIndicator />
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <p className="mt-2 text-body-sm text-content-secondary">
        Current value: {value ?? "Not selected"}
      </p>
    </div>
  );
};
