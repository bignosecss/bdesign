import assert from "node:assert/strict";
import { test } from "node:test";
import { findLegacyNamespace } from "../../../tools/eslint-plugin-bdesign/lib/api-shape.mjs";
import { validateComponentApi } from "./component-contract.mjs";

const ROOT_SOURCE = 'export * from "./components/Widget";\n';

function validFixture() {
  return {
    componentName: "Widget",
    moduleSource: `"use client";
export type WidgetProps = { children?: unknown };
export function Widget(_props: WidgetProps) { return null; }
export function WidgetTrigger() { return null; }
export function WidgetContent() { return null; }
export const widgetVariants = "flat";
`,
    indexSource: `export {
  Widget,
  WidgetTrigger,
  WidgetContent,
  widgetVariants,
  type WidgetProps,
} from "./Widget";
`,
    rootSource: ROOT_SOURCE,
    meta: {
      name: "Widget",
      parts: { WidgetTrigger: "Opens the widget.", WidgetContent: "Widget content." },
    },
  };
}

test("valid flat component contract passes", () => {
  assert.deepEqual(validateComponentApi(validFixture()), []);
});

test("gate rejects exported Object.assign and object-literal namespaces", () => {
  const assign = validFixture();
  assign.moduleSource = `function Root() { return null; }
function Trigger() { return null; }
export const Widget = Object.assign(Root, { Trigger });
`;
  const assignErrors = validateComponentApi(assign);
  assert.ok(
    assignErrors.some((error) => /Object\.assign namespace "Widget"/.test(error)),
    assignErrors.join("\n"),
  );

  const literal = validFixture();
  literal.moduleSource = `function Trigger() { return null; }
export const Widget = { Trigger };
`;
  const literalErrors = validateComponentApi(literal);
  assert.ok(
    literalErrors.some((error) => /object literal namespace "Widget"/.test(error)),
    literalErrors.join("\n"),
  );
});

test("gate rejects missing flat part exports and meta.parts drift", () => {
  const missing = validFixture();
  missing.indexSource = `export { Widget, WidgetContent, type WidgetProps } from "./Widget";\n`;
  const missingErrors = validateComponentApi(missing);
  assert.ok(
    missingErrors.some((error) =>
      /meta\.parts declares "WidgetTrigger" but no flat public export with that name exists/.test(
        error,
      ),
    ),
    missingErrors.join("\n"),
  );

  const missingMeta = validFixture();
  missingMeta.meta = { name: "Widget", parts: { WidgetTrigger: "Opens the widget." } };
  const metaErrors = validateComponentApi(missingMeta);
  assert.ok(
    metaErrors.some((error) =>
      /exported flat part "WidgetContent" is missing from meta\.parts/.test(error),
    ),
    metaErrors.join("\n"),
  );

  const extraMeta = validFixture();
  extraMeta.meta = {
    name: "Widget",
    parts: {
      WidgetTrigger: "Opens the widget.",
      WidgetContent: "Widget content.",
      WidgetMissing: "Does not exist.",
    },
  };
  const extraErrors = validateComponentApi(extraMeta);
  assert.ok(
    extraErrors.some((error) => /meta\.parts declares "WidgetMissing"/.test(error)),
    extraErrors.join("\n"),
  );
});

test("gate rejects wrong prefixes and legacy alias exports", () => {
  const wrongPrefix = validFixture();
  wrongPrefix.moduleSource = `${validFixture().moduleSource}
export function OtherTrigger() { return null; }
`;
  const prefixErrors = validateComponentApi(wrongPrefix);
  assert.ok(
    prefixErrors.some((error) =>
      /exported value "OtherTrigger" does not follow the flat naming rule/.test(error),
    ),
    prefixErrors.join("\n"),
  );

  const legacyAlias = validFixture();
  legacyAlias.moduleSource = `${validFixture().moduleSource}
export const WidgetRoot = Widget;
export type WidgetRootProps = WidgetProps;
`;
  const aliasErrors = validateComponentApi(legacyAlias);
  assert.ok(
    aliasErrors.some((error) =>
      /exported value "WidgetRoot" does not follow the flat naming rule|exported type "WidgetRootProps" was removed/.test(
        error,
      ),
    ),
    aliasErrors.join("\n"),
  );
  assert.ok(
    aliasErrors.some((error) => /exported type "WidgetRootProps" was removed/.test(error)),
    aliasErrors.join("\n"),
  );
});

test("gate rejects legacy dotted namespace keys in meta.parts and demo/meta text", () => {
  const meta = validFixture();
  meta.meta = {
    name: "Widget",
    parts: { "Widget.Trigger": "Legacy namespace key." },
  };
  const errors = validateComponentApi(meta);
  assert.ok(
    errors.some((error) =>
      /meta\.parts key "Widget\.Trigger" is legacy namespace\/alias syntax/.test(error),
    ),
    errors.join("\n"),
  );

  const demoFindings = findLegacyNamespace(
    `import { Dialog } from "@bdesign-react/Dialog";\nexport const Demo = () => <Dialog.Trigger />;\n`,
  );
  assert.ok(
    demoFindings.some(
      (finding) => finding.token === "Dialog.Trigger" && finding.replacement === "DialogTrigger",
    ),
  );
  const metaFindings = findLegacyNamespace(
    `{"parts":{"Toast.useToast":"hook","DialogRoot":"alias"}}`,
  );
  assert.ok(
    metaFindings.some(
      (finding) => finding.token === "Toast.useToast" && finding.replacement === "useToast",
    ),
  );
  assert.ok(
    metaFindings.some(
      (finding) => finding.token === "DialogRoot" && finding.replacement === "Dialog",
    ),
  );
});

test("gate rejects parts that are missing from the root barrel and default exports", () => {
  const rootless = validFixture();
  rootless.rootSource = 'export * from "./components/Other";\n';
  const rootErrors = validateComponentApi(rootless);
  assert.ok(
    rootErrors.some((error) =>
      /part "WidgetTrigger" is not reachable from the package root/.test(error),
    ),
    rootErrors.join("\n"),
  );

  const defaultExport = validFixture();
  defaultExport.moduleSource = `${validFixture().moduleSource}\nexport default Widget;\n`;
  const defaultErrors = validateComponentApi(defaultExport);
  assert.ok(
    defaultErrors.some((error) => /default export is not allowed/.test(error)),
    defaultErrors.join("\n"),
  );

  const defaultFunction = validFixture();
  defaultFunction.moduleSource = `export default function Widget() { return null; }
export function WidgetTrigger() { return null; }
export function WidgetContent() { return null; }
`;
  const defaultFunctionErrors = validateComponentApi(defaultFunction);
  assert.ok(
    defaultFunctionErrors.some((error) => /default export is not allowed/.test(error)),
    defaultFunctionErrors.join("\n"),
  );

  const defaultAlias = validFixture();
  defaultAlias.moduleSource = `${validFixture().moduleSource}\nexport { Widget as default };\n`;
  const defaultAliasErrors = validateComponentApi(defaultAlias);
  assert.ok(
    defaultAliasErrors.some((error) => /default export is not allowed/.test(error)),
    defaultAliasErrors.join("\n"),
  );

  const indirectDefault = validFixture();
  indirectDefault.moduleSource = `${validFixture().moduleSource}
export { default as WidgetTriggerFromHelper } from "./helper";
`;
  const indirectDefaultErrors = validateComponentApi(indirectDefault);
  assert.ok(
    indirectDefaultErrors.some((error) =>
      /re-exporting a default export is not allowed/.test(error),
    ),
    indirectDefaultErrors.join("\n"),
  );
});

test("gate requires the flat root export in module, index and root barrel", () => {
  const missingRoot = validFixture();
  missingRoot.moduleSource = `export type WidgetProps = { children?: unknown };
export function WidgetTrigger() { return null; }
export function WidgetContent() { return null; }
`;
  missingRoot.indexSource = `export {
  WidgetTrigger,
  WidgetContent,
  type WidgetProps,
} from "./Widget";
`;
  const errors = validateComponentApi(missingRoot);
  assert.ok(
    errors.some((error) => /missing flat root export "Widget"/.test(error)),
    errors.join("\n"),
  );
  assert.ok(
    errors.some((error) => /root export "Widget" is missing from the component index/.test(error)),
    errors.join("\n"),
  );

  const missingRootBarrel = validFixture();
  missingRootBarrel.rootSource = 'export * from "./components/Other";\n';
  const barrelErrors = validateComponentApi(missingRootBarrel);
  assert.ok(
    barrelErrors.some((error) =>
      /root "Widget" is not reachable from the package root/.test(error),
    ),
    barrelErrors.join("\n"),
  );
});

test("gate accepts the documented rootless ToastProvider root", () => {
  const toast = {
    componentName: "Toast",
    moduleSource: `export type ToastProviderProps = { children?: unknown };
export type ToastActionProps = { children?: unknown };
export function ToastProvider(_props: ToastProviderProps) { return null; }
export function ToastAction(_props: ToastActionProps) { return null; }
export function useToast() { return null; }
`,
    indexSource: `export {
  ToastProvider,
  ToastAction,
  useToast,
  type ToastProviderProps,
  type ToastActionProps,
} from "./Toast";
`,
    rootSource: 'export * from "./components/Toast";\n',
    meta: {
      name: "Toast",
      parts: {
        ToastProvider: "Root provider.",
        ToastAction: "Optional action.",
        useToast: "Toast hook.",
      },
    },
  };
  assert.deepEqual(validateComponentApi(toast), []);
});

test("gate requires a re-exported type to be an actual type export", () => {
  const valueAsType = validFixture();
  valueAsType.moduleSource = `${validFixture().moduleSource}
export const WidgetExtraProps = "not a type";
`;
  valueAsType.indexSource = `${validFixture().indexSource}
export type { WidgetExtraProps } from "./Widget";
`;
  const errors = validateComponentApi(valueAsType);
  assert.ok(
    errors.some((error) =>
      /re-exports type "WidgetExtraProps" which Widget\.tsx does not export as a type/.test(error),
    ),
    errors.join("\n"),
  );
});
