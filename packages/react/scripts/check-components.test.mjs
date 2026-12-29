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
});
