/**
 * Shared flat-API contract helpers (DECISIONS D48).
 *
 * Used by the repo-local ESLint rule, the component contract gate, the docs/registry
 * checks and the agent eval grader so every surface detects the same legacy syntax and
 * applies the same flat naming rules.
 */

export const COMPONENT_NAMES = ["Dialog", "Menu", "Select", "HoverCard", "Tabs", "Toast"];

/**
 * Components whose public root export is not the bare component name. Toast is a provider and
 * hook pair with no bare `Toast` component; `ToastProvider` is its root.
 */
export const ROOT_EXPORT_NAMES = { Toast: "ToastProvider" };

export function rootExportName(componentName) {
  return ROOT_EXPORT_NAMES[componentName] ?? componentName;
}

/** Removed namespace members and their flat named replacements. */
export const LEGACY_MEMBER_MAP = {
  "Dialog.Root": "Dialog",
  "Dialog.Trigger": "DialogTrigger",
  "Dialog.Backdrop": "DialogBackdrop",
  "Dialog.Content": "DialogContent",
  "Dialog.Title": "DialogTitle",
  "Dialog.Description": "DialogDescription",
  "Dialog.Close": "DialogClose",
  "Dialog.Footer": "DialogFooter",
  "Menu.Root": "Menu",
  "Menu.Trigger": "MenuTrigger",
  "Menu.Content": "MenuContent",
  "Menu.Item": "MenuItem",
  "Menu.Group": "MenuGroup",
  "Menu.GroupLabel": "MenuGroupLabel",
  "Menu.RadioGroup": "MenuRadioGroup",
  "Menu.RadioItem": "MenuRadioItem",
  "Menu.RadioItemIndicator": "MenuRadioItemIndicator",
  "Menu.Separator": "MenuSeparator",
  "Select.Root": "Select",
  "Select.Trigger": "SelectTrigger",
  "Select.Content": "SelectContent",
  "Select.Item": "SelectItem",
  "Select.ItemText": "SelectItemText",
  "Select.ItemIndicator": "SelectItemIndicator",
  "Select.Group": "SelectGroup",
  "Select.GroupLabel": "SelectGroupLabel",
  "HoverCard.Root": "HoverCard",
  "HoverCard.Trigger": "HoverCardTrigger",
  "HoverCard.Content": "HoverCardContent",
  "Tabs.Root": "Tabs",
  "Tabs.List": "TabsList",
  "Tabs.Tab": "TabsTrigger",
  "Tabs.Panel": "TabsContent",
  "Tabs.Indicator": "TabsIndicator",
  "Toast.Provider": "ToastProvider",
  "Toast.Action": "ToastAction",
  "Toast.useToast": "useToast",
};

/** Removed flat aliases and their current flat names. */
export const LEGACY_FLAT_ALIASES = {
  DialogRoot: "Dialog",
  MenuRoot: "Menu",
  SelectRoot: "Select",
  HoverCardRoot: "HoverCard",
  TabsRoot: "Tabs",
  TabsTab: "TabsTrigger",
  TabsRootProps: "TabsProps",
  HoverCardRootProps: "HoverCardProps",
};

const ESCAPE_REGEXP = /[.*+?^${}()|[\]\\]/g;

function escapeRegExp(value) {
  return value.replace(ESCAPE_REGEXP, "\\$&");
}

const MEMBER_TOKENS = Object.keys(LEGACY_MEMBER_MAP).sort((a, b) => b.length - a.length);
const FLAT_TOKENS = Object.keys(LEGACY_FLAT_ALIASES).sort((a, b) => b.length - a.length);

const LEGACY_TOKEN_RE = new RegExp(
  [
    ...MEMBER_TOKENS.map((token) => escapeRegExp(token)),
    ...FLAT_TOKENS.map((token) => escapeRegExp(token)),
  ].join("|"),
  "g",
);

const GENERIC_NAMESPACE_RE = /\b(Dialog|Menu|Select|HoverCard|Tabs|Toast)\.([A-Z][A-Za-z0-9_]*)\b/g;

function lineAndColumn(text, index) {
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === "\n") {
      line += 1;
      lastNewline = i;
    }
  }
  return { line, column: index - lastNewline };
}

/**
 * Find legacy namespace API syntax in arbitrary text: removed dotted members
 * (`Dialog.Trigger`, `Toast.useToast`), unknown dotted members on the six roots
 * (`Dialog.Anything`) and removed flat aliases (`DialogRoot`, `TabsRootProps`).
 *
 * @param {string} text
 * @returns {{ index: number, line: number, column: number, token: string, replacement: string | null }[]}
 */
export function findLegacyNamespace(text) {
  const found = new Map();
  for (const match of text.matchAll(LEGACY_TOKEN_RE)) {
    const token = match[0];
    const replacement = LEGACY_MEMBER_MAP[token] ?? LEGACY_FLAT_ALIASES[token] ?? null;
    found.set(match.index, {
      index: match.index,
      ...lineAndColumn(text, match.index),
      token,
      replacement,
    });
  }
  for (const match of text.matchAll(GENERIC_NAMESPACE_RE)) {
    if (found.has(match.index)) continue;
    const [, component, member] = match;
    const token = `${component}.${member}`;
    const replacement = LEGACY_MEMBER_MAP[token] ?? `${component}${member}`;
    found.set(match.index, {
      index: match.index,
      ...lineAndColumn(text, match.index),
      token,
      replacement,
    });
  }
  return [...found.values()].sort((a, b) => a.index - b.index);
}

export function isVariantsHelper(name) {
  return /^[a-z][A-Za-z0-9]*[Vv]ariants$/.test(name);
}

export function isHookName(name) {
  return /^use[A-Z][A-Za-z0-9]*$/.test(name);
}

export function isLegacyExportName(name) {
  return Object.hasOwn(LEGACY_FLAT_ALIASES, name) || /Root(?:Props)?$/.test(name);
}

/** Flat value naming rule: bare root, `NamePart`, `use*` hooks or `*variants` helpers. */
export function isAllowedValueExport(componentName, name) {
  if (isLegacyExportName(name)) return false;
  if (name === componentName) return true;
  if (isHookName(name) || isVariantsHelper(name)) return true;
  return (
    name.startsWith(componentName) &&
    name.length > componentName.length &&
    /^[A-Z]/.test(name[componentName.length])
  );
}

/** Export types follow the flat names; only removed Root/legacy aliases are rejected. */
export function isAllowedTypeExport(_componentName, name) {
  return !isLegacyExportName(name);
}

/** Public part exports of a component (everything except the root and variants helpers). */
export function isPartExportName(componentName, name) {
  if (name === componentName || isVariantsHelper(name)) return false;
  if (isHookName(name)) return true;
  return (
    name.startsWith(componentName) &&
    name.length > componentName.length &&
    /^[A-Z]/.test(name[componentName.length])
  );
}
