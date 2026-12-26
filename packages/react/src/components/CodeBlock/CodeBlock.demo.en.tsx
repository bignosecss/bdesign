"use client";

import { CodeBlock } from "./CodeBlock";

const SAMPLE = `export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}`;

export const LanguageAndCopy = () => (
  <div className="w-full max-w-md">
    <CodeBlock language="ts" code={SAMPLE} />
  </div>
);

export const NumberedLines = () => (
  <div className="w-full max-w-md">
    <CodeBlock language="ts" code={SAMPLE} lineNumbers />
  </div>
);
