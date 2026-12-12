// GENERATED FILE - run `pnpm registry` after changing component metadata.
export type PropRow = {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
};

export type RegistryEntry = {
  name: string;
  slug: string;
  category: string;
  status: string;
  since: string;
  description: string;
  meta: Record<string, unknown>;
  props: PropRow[];
  demos: { name: string; code: string }[];
};

export const registry: RegistryEntry[] = [
  {
    "name": "Heading",
    "slug": "heading",
    "category": "Typography",
    "status": "stable",
    "since": "0.1.0",
    "description": "区块与页面标题；层级结构与视觉字号分开控制。",
    "meta": {
      "name": "Heading",
      "category": "Typography",
      "status": "stable",
      "since": "0.1.0",
      "description": "区块与页面标题；层级结构与视觉字号分开控制。",
      "whenToUse": "页面标题、区块标题，需要进入文档大纲的位置。",
      "whenNotToUse": [
        {
          "case": "正文强调",
          "useInstead": "Text 配合合适的 tone"
        },
        {
          "case": "卡片内的短标题",
          "useInstead": "CardTitle"
        },
        {
          "case": "按钮或标签文字",
          "useInstead": "Button 或 Badge"
        }
      ],
      "variants": {},
      "sizes": {
        "lg": "24/32，页面主标题。",
        "md": "18/28，默认区块标题。",
        "sm": "16/24，卡片或小节标题。"
      },
      "limits": {
        "levelsPerPage": {
          "h1": 1
        }
      },
      "aliases": [
        "标题",
        "H1-H6"
      ],
      "replaces": [
        "<h1>-<h6> 手写字号"
      ],
      "example": "<Heading level={2} size=\"md\">项目</Heading>",
      "tokens": [
        "--content-primary",
        "--text-headline-lg",
        "--text-headline-md",
        "--text-headline-sm"
      ],
      "defaults": {
        "level": 2,
        "size": "md"
      }
    },
    "props": [
      {
        "name": "size",
        "type": "\"lg\" | \"md\" | \"sm\"",
        "required": false,
        "description": ""
      },
      {
        "name": "level",
        "type": "undefined | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "defaultValue": "2",
        "description": "Heading level, which also selects the element (h1-h6)."
      }
    ],
    "demos": [
      {
        "name": "Levels",
        "code": "export const Levels = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={1} size=\"lg\">\n      页面标题\n    </Heading>\n    <Heading level={2}>区块标题</Heading>\n    <Heading level={3} size=\"sm\">\n      小节标题\n    </Heading>\n  </div>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={2} size=\"lg\">\n      24/32\n    </Heading>\n    <Heading level={2} size=\"md\">\n      18/28\n    </Heading>\n    <Heading level={2} size=\"sm\">\n      16/24\n    </Heading>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Text",
    "slug": "text",
    "category": "Typography",
    "status": "stable",
    "since": "0.1.0",
    "description": "正文与辅助文字的语义包装。",
    "meta": {
      "name": "Text",
      "category": "Typography",
      "status": "stable",
      "since": "0.1.0",
      "description": "正文与辅助文字的语义包装。",
      "whenToUse": "正文、说明、标签等成段或成行的文字。",
      "whenNotToUse": [
        {
          "case": "页面或区块标题",
          "useInstead": "Heading"
        },
        {
          "case": "单个状态的短标签",
          "useInstead": "Badge"
        },
        {
          "case": "可点击的动作",
          "useInstead": "Button"
        }
      ],
      "variants": {},
      "sizes": {
        "body-lg": "阅读面正文，16/24。",
        "body-md": "默认正文，14/20。",
        "body-sm": "密集元数据，12/16。",
        "label-md": "表单标签，14/20 中等字重。",
        "label-sm": "小号标签，12/16 半粗。",
        "caption": "仅保留给旧的 11px 用法。"
      },
      "tones": {
        "primary": "正文与可操作文字。",
        "secondary": "说明与元数据。",
        "tertiary": "可跳过的信息；不要放在 raised 表面上。"
      },
      "limits": {
        "tertiaryOnRaisedSurfaces": "forbidden"
      },
      "aliases": [
        "正文",
        "Paragraph"
      ],
      "replaces": [
        "<p> 手写颜色",
        "<span> 手写字号"
      ],
      "example": "<Text tone=\"secondary\" size=\"body-sm\">最近更新 3 分钟前</Text>",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary"
      ],
      "defaults": {
        "size": "body-md",
        "tone": "primary"
      }
    },
    "props": [
      {
        "name": "size",
        "type": "\"body-lg\" | \"body-md\" | \"body-sm\" | \"label-md\" | \"label-sm\" | \"caption\"",
        "required": false,
        "description": ""
      },
      {
        "name": "tone",
        "type": "\"primary\" | \"secondary\" | \"tertiary\"",
        "required": false,
        "description": ""
      },
      {
        "name": "as",
        "type": "ElementType",
        "required": false,
        "description": "Rendered element. Defaults to `span`."
      }
    ],
    "demos": [
      {
        "name": "Tones",
        "code": "export const Tones = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Text>主要正文，承载可操作的信息。</Text>\n    <Text tone=\"secondary\">次要说明，解释上面的正文。</Text>\n    <Text tone=\"tertiary\">可跳过的元数据，例如时间戳。</Text>\n  </div>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Text size=\"body-lg\">body-lg 16/24</Text>\n    <Text size=\"body-md\">body-md 14/20</Text>\n    <Text size=\"body-sm\">body-sm 12/16</Text>\n  </div>\n);"
      },
      {
        "name": "Paragraph",
        "code": "export const Paragraph = () => (\n  <Text as=\"p\" tone=\"secondary\">\n    Text 通过 <code>as</code> 选择元素，通过 <code>tone</code> 表达层级，不接受字号或颜色 props。\n  </Text>\n);"
      }
    ]
  },
  {
    "name": "Button",
    "slug": "button",
    "category": "Actions",
    "status": "stable",
    "since": "0.1.0",
    "description": "触发一个动作；导航请用链接。",
    "meta": {
      "name": "Button",
      "category": "Actions",
      "status": "stable",
      "since": "0.1.0",
      "description": "触发一个动作；导航请用链接。",
      "whenToUse": "提交表单、确认操作，或触发一个明确的状态变化。",
      "whenNotToUse": [
        {
          "case": "只是跳转到另一个页面",
          "useInstead": "路由的 <Link>，或 <Button asChild> 包住它"
        },
        {
          "case": "空间很窄的纯图标动作",
          "useInstead": "IconButton"
        },
        {
          "case": "在多个选项之间切换",
          "useInstead": "Chip 或 Tabs"
        }
      ],
      "variants": {
        "filled": "页面上唯一最重要的动作，每屏最多 1 个。",
        "tonal": "次要动作，默认选择。",
        "text": "低强调动作，如取消、重置。",
        "outlined": "需要边框区隔的次要动作。",
        "ghost": "工具栏或菜单内的无底色动作。"
      },
      "sizes": {
        "sm": "紧凑工具栏",
        "md": "默认",
        "lg": "页头主操作"
      },
      "limits": {
        "labelChars": 16,
        "filledPerView": 1,
        "children": "text-only",
        "minTouchTargetPx": 48
      },
      "aliases": [
        "CTA",
        "主按钮"
      ],
      "replaces": [
        "<button>",
        "<a role=button>"
      ],
      "example": "<Button variant=\"filled\">保存</Button>",
      "tokens": [
        "--button-primary-bg",
        "--button-primary-fg",
        "--button-secondary-bg",
        "--button-secondary-fg",
        "--accent-text",
        "--content-primary",
        "--border-strong",
        "--focus-ring"
      ],
      "defaults": {
        "variant": "filled",
        "size": "md"
      },
      "counterExample": "<Button bg=\"#ffcbf1\" paddingX={24}>保存</Button>"
    },
    "props": [
      {
        "name": "variant",
        "type": "\"filled\" | \"tonal\" | \"text\" | \"outlined\" | \"ghost\"",
        "required": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "description": ""
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Render the child element instead of a `button`, merging props and ref."
      }
    ],
    "demos": [
      {
        "name": "Filled",
        "code": "export const Filled = () => <Button variant=\"filled\">保存</Button>;"
      },
      {
        "name": "Variants",
        "code": "export const Variants = () => (\n  <div className=\"flex flex-wrap items-center gap-3\">\n    <Button variant=\"filled\">保存</Button>\n    <Button variant=\"tonal\">预览</Button>\n    <Button variant=\"text\">取消</Button>\n    <Button variant=\"outlined\">导出</Button>\n    <Button variant=\"ghost\">更多</Button>\n  </div>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-wrap items-center gap-3\">\n    <Button size=\"sm\">小</Button>\n    <Button size=\"md\">默认</Button>\n    <Button size=\"lg\">大</Button>\n  </div>\n);"
      },
      {
        "name": "AsLink",
        "code": "export const AsLink = () => (\n  <Button asChild variant=\"text\">\n    <a href=\"/settings\">打开配置</a>\n  </Button>\n);"
      },
      {
        "name": "Disabled",
        "code": "export const Disabled = () => <Button disabled>不可用</Button>;"
      }
    ]
  },
  {
    "name": "IconButton",
    "slug": "icon-button",
    "category": "Actions",
    "status": "stable",
    "since": "0.1.0",
    "description": "只有图标的动作按钮，必须提供无障碍名称。",
    "meta": {
      "name": "IconButton",
      "category": "Actions",
      "status": "stable",
      "since": "0.1.0",
      "description": "只有图标的动作按钮，必须提供无障碍名称。",
      "whenToUse": "工具栏、头部、卡片角落等空间很窄的动作。",
      "whenNotToUse": [
        {
          "case": "动作有文字标签",
          "useInstead": "Button"
        },
        {
          "case": "在选项间切换",
          "useInstead": "Chip 或 Tabs"
        },
        {
          "case": "只是展示状态",
          "useInstead": "Dot 或 Badge"
        }
      ],
      "variants": {
        "ghost": "默认；工具栏内不抢视觉。",
        "filled": "页面上最重要的图标动作，谨慎使用。",
        "tonal": "次要图标动作。",
        "text": "低强调，如关闭。",
        "outlined": "需要边框区隔。"
      },
      "sizes": {
        "sm": "40px",
        "md": "48px",
        "lg": "56px"
      },
      "limits": {
        "minTouchTargetPx": 40,
        "label": "required",
        "children": "single-icon"
      },
      "aliases": [
        "图标按钮",
        "Icon action"
      ],
      "replaces": [
        "<button> 只放 svg 且没有 aria-label"
      ],
      "example": "<IconButton label=\"关闭\" variant=\"ghost\"><CloseIcon /></IconButton>",
      "tokens": [
        "--button-primary-bg",
        "--button-secondary-bg",
        "--content-primary",
        "--accent-text",
        "--border-strong",
        "--focus-ring"
      ],
      "defaults": {
        "variant": "ghost",
        "size": "md"
      }
    },
    "props": [
      {
        "name": "variant",
        "type": "\"filled\" | \"tonal\" | \"text\" | \"outlined\" | \"ghost\"",
        "required": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name. Required: an icon alone carries no text."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Ghost",
        "code": "export const Ghost = () => (\n  <IconButton label=\"关闭\">\n    <CloseIcon />\n  </IconButton>\n);"
      },
      {
        "name": "Variants",
        "code": "export const Variants = () => (\n  <div className=\"flex items-center gap-3\">\n    <IconButton label=\"新建\" variant=\"filled\">\n      <PlusIcon />\n    </IconButton>\n    <IconButton label=\"新建\" variant=\"tonal\">\n      <PlusIcon />\n    </IconButton>\n    <IconButton label=\"关闭\" variant=\"outlined\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"关闭\" variant=\"text\">\n      <CloseIcon />\n    </IconButton>\n  </div>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex items-center gap-3\">\n    <IconButton label=\"关闭\" size=\"sm\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"关闭\" size=\"md\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"关闭\" size=\"lg\">\n      <CloseIcon />\n    </IconButton>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Field",
    "slug": "field",
    "category": "Forms",
    "status": "stable",
    "since": "0.1.0",
    "description": "把 label、description、error 与一个表单控件关联起来。",
    "meta": {
      "name": "Field",
      "category": "Forms",
      "status": "stable",
      "since": "0.1.0",
      "description": "把 label、description、error 与一个表单控件关联起来。",
      "whenToUse": "任何需要可见标签的 Input、Textarea 或 Select。",
      "whenNotToUse": [
        {
          "case": "只有搜索框且已有 aria-label",
          "useInstead": "Input 加 aria-label"
        },
        {
          "case": "一组单选或多选",
          "useInstead": "Fieldset 结构 + 各自的 radio/checkbox"
        },
        {
          "case": "非表单的说明文字",
          "useInstead": "Text"
        }
      ],
      "variants": {},
      "limits": {
        "children": "exactly-one-control",
        "errorChars": 120
      },
      "aliases": [
        "FormField",
        "表单项"
      ],
      "replaces": [
        "手拼 htmlFor / aria-describedby / aria-invalid"
      ],
      "example": "<Field label=\"项目名称\" description=\"用于看板展示\"><Input /></Field>",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--error-base"
      ],
      "counterExample": "<Input placeholder=\"邮箱\" />"
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Visible label text. Associated with the control automatically."
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "description": "Optional help text, referenced by `aria-describedby`."
      },
      {
        "name": "error",
        "type": "string",
        "required": false,
        "description": "Validation message. When present the control is marked invalid."
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Field label=\"项目名称\" description=\"用于看板展示，最多 24 个字。\">\n    <Input placeholder=\"例如：移动端改版\" />\n  </Field>\n);"
      },
      {
        "name": "Required",
        "code": "export const Required = () => (\n  <Field label=\"负责人\" required>\n    <Input placeholder=\"输入姓名\" />\n  </Field>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field label=\"邮箱\" error=\"请输入有效的邮箱地址\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
      }
    ]
  },
  {
    "name": "Input",
    "slug": "input",
    "category": "Forms",
    "status": "stable",
    "since": "0.1.0",
    "description": "单行文本输入。",
    "meta": {
      "name": "Input",
      "category": "Forms",
      "status": "stable",
      "since": "0.1.0",
      "description": "单行文本输入。",
      "whenToUse": "一行的文本、数字、邮箱、密码等输入。",
      "whenNotToUse": [
        {
          "case": "多行文本",
          "useInstead": "Textarea"
        },
        {
          "case": "从固定选项中选择",
          "useInstead": "Select"
        },
        {
          "case": "没有可见标签的场景",
          "useInstead": "Input 加 aria-label"
        }
      ],
      "variants": {},
      "sizes": {
        "sm": "36px，密集表单。",
        "md": "40px，默认。"
      },
      "limits": {
        "placeholderIsNotLabel": true,
        "minFontSizePx": 14
      },
      "aliases": [
        "文本框",
        "Text field"
      ],
      "replaces": [
        "<input> 手写边框和 focus ring"
      ],
      "example": "<Field label=\"名称\"><Input placeholder=\"项目名称\" /></Field>",
      "tokens": [
        "--input-bg",
        "--input-fg",
        "--border-control",
        "--content-secondary",
        "--focus-ring",
        "--error-base"
      ],
      "defaults": {
        "size": "md"
      }
    },
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Field label=\"项目名称\">\n    <Input placeholder=\"例如：移动端改版\" />\n  </Field>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-3\">\n    <Input size=\"sm\" aria-label=\"小号\" placeholder=\"小号\" />\n    <Input size=\"md\" aria-label=\"默认\" placeholder=\"默认\" />\n  </div>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field label=\"邮箱\" error=\"请输入有效的邮箱地址\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
      },
      {
        "name": "Disabled",
        "code": "export const Disabled = () => (\n  <Field label=\"只读字段\">\n    <Input disabled defaultValue=\"不可编辑\" />\n  </Field>\n);"
      }
    ]
  },
  {
    "name": "Select",
    "slug": "select",
    "category": "Forms",
    "status": "stable",
    "since": "0.1.0",
    "description": "从固定选项中选择一个值；列表导航、typeahead 与 portal 由底座负责。",
    "meta": {
      "name": "Select",
      "category": "Forms",
      "status": "stable",
      "since": "0.1.0",
      "description": "从固定选项中选择一个值；列表导航、typeahead 与 portal 由底座负责。",
      "whenToUse": "5 个以上固定选项，或需要保持表单行高一致。",
      "whenNotToUse": [
        {
          "case": "只有 2-4 个选项且希望一眼看全",
          "useInstead": "Chip 组或 radio 组"
        },
        {
          "case": "需要同时选择多个值",
          "useInstead": "Checkbox 列表（Phase C）"
        },
        {
          "case": "选项来自远程搜索",
          "useInstead": "Combobox（Phase C）"
        }
      ],
      "variants": {},
      "parts": {
        "Select.Trigger": "触发按钮；placeholder 在未选时显示。",
        "Select.Content": "Portal + Positioner + Popup。",
        "Select.Item": "一个选项；需要 ItemText 提供文本。",
        "Select.ItemIndicator": "选中标记。",
        "Select.Group": "选项分组。",
        "Select.GroupLabel": "分组标题。"
      },
      "limits": {
        "options": 20,
        "valueType": "string",
        "placeholderIsNotLabel": true
      },
      "aliases": [
        "下拉选择",
        "Dropdown select"
      ],
      "replaces": [
        "<select> 手写样式，或手写 listbox"
      ],
      "example": "<Select defaultValue=\"todo\"><Select.Trigger aria-label=\"状态\" /><Select.Content><Select.Item value=\"todo\"><Select.ItemText>待办</Select.ItemText></Select.Item></Select.Content></Select>",
      "tokens": [
        "--input-bg",
        "--input-fg",
        "--border-control",
        "--focus-ring",
        "--surface-default",
        "--surface-muted",
        "--elevation-overlay-shadow",
        "--accent-text"
      ]
    },
    "props": [
      {
        "name": "inputRef",
        "type": "Ref<HTMLInputElement>",
        "required": false,
        "description": "A ref to access the hidden input element."
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "description": "Identifies the field when a form is submitted."
      },
      {
        "name": "id",
        "type": "string",
        "required": false,
        "description": "The id of the Select."
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the user must choose a value before submitting a form."
      },
      {
        "name": "readOnly",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the user should be unable to choose a different option from the select popup."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the component should ignore user interaction."
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether multiple items can be selected."
      },
      {
        "name": "highlightItemOnHover",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Whether moving the pointer over items should highlight them.\nDisabling this prop allows CSS `:hover` to be differentiated from the `:focus` (`data-highlighted`) state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the select popup is initially open.\n\nTo render a controlled select popup, use the `open` prop instead."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean, eventDetails: SelectRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the select popup is opened or closed."
      },
      {
        "name": "onOpenChangeComplete",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Event handler called after any animations complete when the select popup is opened or closed."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Whether the select popup is currently open."
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Determines if the select enters a modal state when open.\n- `true`: user interaction is limited to the select: document page scroll is locked and and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<SelectRootActions>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: When specified, the select will not be unmounted when closed.\nInstead, the `unmount` function must be called to unmount the select manually.\nUseful when the select's animation is controlled by an external library."
      },
      {
        "name": "items",
        "type": "Record<string, ReactNode> | readonly { label: ReactNode; value: any; }[]",
        "required": false,
        "description": "Data structure of the items rendered in the select popup.\nWhen specified, `<Select.Value>` renders the label of the selected item instead of the raw value.\n@example ```tsx\nconst items = {\n  sans: 'Sans-serif',\n  serif: 'Serif',\n  mono: 'Monospace',\n  cursive: 'Cursive',\n};\n<Select.Root items={items} />\n```"
      },
      {
        "name": "itemToStringLabel",
        "type": "((itemValue: Value) => string)",
        "required": false,
        "description": "When the item values are objects (`<Select.Item value={object}>`), this function converts the object value to a string representation for display in the trigger.\nIf the shape of the object is `{ value, label }`, the label will be used automatically without needing to specify this prop."
      },
      {
        "name": "itemToStringValue",
        "type": "((itemValue: Value) => string)",
        "required": false,
        "description": "When the item values are objects (`<Select.Item value={object}>`), this function converts the object value to a string representation for form submission.\nIf the shape of the object is `{ value, label }`, the value will be used automatically without needing to specify this prop."
      },
      {
        "name": "isItemEqualToValue",
        "type": "((itemValue: Value, value: Value) => boolean)",
        "required": false,
        "description": "Custom comparison logic used to determine if a select item value matches the current selected value. Useful when item values are objects without matching referentially.\nDefaults to `Object.is` comparison."
      },
      {
        "name": "defaultValue",
        "type": "SelectValueType<Value, Multiple>",
        "required": false,
        "description": "The uncontrolled value of the select when it’s initially rendered.\n\nTo render a controlled select, use the `value` prop instead."
      },
      {
        "name": "value",
        "type": "SelectValueType<Value, Multiple>",
        "required": false,
        "description": "The value of the select. Use when controlled."
      },
      {
        "name": "onValueChange",
        "type": "((value: SelectValueType<Value, Multiple> | (Multiple extends true ? never : null), eventDetails: SelectRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the value of the select changes."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <div className=\"w-64\">\n    <Select defaultValue=\"todo\">\n      <Select.Trigger aria-label=\"状态\" />\n      <Select.Content>\n        <Select.Item value=\"todo\">\n          <Select.ItemText>待办</Select.ItemText>\n          <Select.ItemIndicator />\n        </Select.Item>\n        <Select.Item value=\"doing\">\n          <Select.ItemText>进行中</Select.ItemText>\n          <Select.ItemIndicator />\n        </Select.Item>\n        <Select.Item value=\"done\">\n          <Select.ItemText>已完成</Select.ItemText>\n          <Select.ItemIndicator />\n        </Select.Item>\n      </Select.Content>\n    </Select>\n  </div>\n);"
      },
      {
        "name": "InField",
        "code": "export const InField = () => {\n  const [value, setValue] = useState<string | null>(null);\n  return (\n    <div className=\"w-64\">\n      <Field label=\"优先级\" description=\"决定任务在列表中的顺序。\">\n        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>\n          <Select.Trigger placeholder=\"选择优先级\" />\n          <Select.Content>\n            <Select.Item value=\"high\">\n              <Select.ItemText>高</Select.ItemText>\n              <Select.ItemIndicator />\n            </Select.Item>\n            <Select.Item value=\"medium\">\n              <Select.ItemText>中</Select.ItemText>\n              <Select.ItemIndicator />\n            </Select.Item>\n            <Select.Item value=\"low\">\n              <Select.ItemText>低</Select.ItemText>\n              <Select.ItemIndicator />\n            </Select.Item>\n          </Select.Content>\n        </Select>\n      </Field>\n      <p className=\"mt-2 text-body-sm text-content-secondary\">当前值：{value ?? \"未选择\"}</p>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Textarea",
    "slug": "textarea",
    "category": "Forms",
    "status": "stable",
    "since": "0.1.0",
    "description": "多行文本输入。",
    "meta": {
      "name": "Textarea",
      "category": "Forms",
      "status": "stable",
      "since": "0.1.0",
      "description": "多行文本输入。",
      "whenToUse": "描述、备注、评论等多行输入。",
      "whenNotToUse": [
        {
          "case": "一行即可容纳",
          "useInstead": "Input"
        },
        {
          "case": "固定选项",
          "useInstead": "Select"
        }
      ],
      "variants": {},
      "sizes": {
        "sm": "80px 起，密集表单。",
        "md": "96px 起，默认。"
      },
      "limits": {
        "resize": "vertical-only",
        "placeholderIsNotLabel": true
      },
      "aliases": [
        "多行输入",
        "Text area"
      ],
      "replaces": [
        "<textarea> 手写边框和 focus ring"
      ],
      "example": "<Field label=\"备注\"><Textarea rows={4} /></Field>",
      "tokens": [
        "--input-bg",
        "--input-fg",
        "--border-control",
        "--content-secondary",
        "--focus-ring",
        "--error-base"
      ],
      "defaults": {
        "size": "md"
      }
    },
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Field label=\"备注\" description=\"最多 500 字。\">\n    <Textarea rows={4} placeholder=\"补充说明…\" />\n  </Field>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field label=\"备注\" error=\"内容超出长度限制\">\n    <Textarea rows={3} defaultValue=\"这是一段超出限制的说明。\" />\n  </Field>\n);"
      }
    ]
  },
  {
    "name": "Avatar",
    "slug": "avatar",
    "category": "Content",
    "status": "stable",
    "since": "0.1.0",
    "description": "人物或实体的身份标识，缺图时回退到首字母。",
    "meta": {
      "name": "Avatar",
      "category": "Content",
      "status": "stable",
      "since": "0.1.0",
      "description": "人物或实体的身份标识，缺图时回退到首字母。",
      "whenToUse": "用户、团队、项目所有者的身份展示。",
      "whenNotToUse": [
        {
          "case": "展示状态",
          "useInstead": "Dot"
        },
        {
          "case": "展示分类",
          "useInstead": "Badge"
        },
        {
          "case": "需要点击进入资料页",
          "useInstead": "IconButton 或 Button 包住 Avatar"
        }
      ],
      "variants": {},
      "sizes": {
        "sm": "32px，列表内。",
        "md": "40px，默认。",
        "lg": "48px，详情页。"
      },
      "limits": {
        "fallbackChars": 2,
        "alt": "required"
      },
      "aliases": [
        "头像",
        "Profile image"
      ],
      "replaces": [
        "<img className=\"rounded-full\"> 无回退"
      ],
      "example": "<Avatar alt=\"安冉\" fallback=\"安\" src=\"/me.png\" />",
      "tokens": [
        "--accent-container",
        "--accent-container-foreground"
      ],
      "defaults": {
        "size": "md"
      },
      "counterExample": "<Avatar alt=\"\" fallback=\"安\" />"
    },
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "description": ""
      },
      {
        "name": "src",
        "type": "string",
        "required": false,
        "description": ""
      },
      {
        "name": "alt",
        "type": "string",
        "required": true,
        "description": "Accessible name for the person or entity. Required."
      },
      {
        "name": "fallback",
        "type": "string",
        "required": true,
        "description": "1-2 characters shown when there is no image."
      }
    ],
    "demos": [
      {
        "name": "Fallback",
        "code": "export const Fallback = () => <Avatar alt=\"安冉\" fallback=\"安\" />;"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex items-end gap-3\">\n    <Avatar alt=\"安冉\" fallback=\"安\" size=\"sm\" />\n    <Avatar alt=\"安冉\" fallback=\"安\" size=\"md\" />\n    <Avatar alt=\"安冉\" fallback=\"安\" size=\"lg\" />\n  </div>\n);"
      },
      {
        "name": "WithImage",
        "code": "export const WithImage = () => (\n  <Avatar\n    alt=\"安冉\"\n    fallback=\"安\"\n    src=\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23ffcbf1'/%3E%3Ccircle cx='24' cy='18' r='8' fill='%238c4382'/%3E%3Cpath d='M8 46c2-10 8-14 16-14s14 4 16 14z' fill='%238c4382'/%3E%3C/svg%3E\"\n  />\n);"
      }
    ]
  },
  {
    "name": "Badge",
    "slug": "badge",
    "category": "Content",
    "status": "stable",
    "since": "0.1.0",
    "description": "不可交互的短状态标签。",
    "meta": {
      "name": "Badge",
      "category": "Content",
      "status": "stable",
      "since": "0.1.0",
      "description": "不可交互的短状态标签。",
      "whenToUse": "一两个词的状态：进行中、已归档、需要确认。",
      "whenNotToUse": [
        {
          "case": "用户可以点击或筛选",
          "useInstead": "Chip"
        },
        {
          "case": "需要移除的标记",
          "useInstead": "Chip 带 onRemove"
        },
        {
          "case": "一句话的错误提示",
          "useInstead": "Banner 或 Field 的 error"
        }
      ],
      "variants": {},
      "tones": {
        "neutral": "默认状态，无情绪。",
        "accent": "品牌相关或当前选中。",
        "success": "已完成、通过。",
        "warning": "需要留意但没有失败。",
        "info": "中性提示。",
        "error": "失败或阻塞。"
      },
      "limits": {
        "chars": 12,
        "lines": 1,
        "interactive": false
      },
      "aliases": [
        "标签",
        "Status pill"
      ],
      "replaces": [
        "<span> 手写圆角背景"
      ],
      "example": "<Badge tone=\"success\">已完成</Badge>",
      "tokens": [
        "--surface-muted",
        "--accent-container",
        "--success-container",
        "--warning-container",
        "--info-container",
        "--error-container"
      ],
      "defaults": {
        "tone": "neutral",
        "size": "sm"
      },
      "counterExample": "<Badge onClick={() => setFilter(\"doing\")}>进行中</Badge>",
      "sizes": {
        "sm": "20px，默认。",
        "md": "24px，行高更宽松时。"
      }
    },
    "props": [
      {
        "name": "tone",
        "type": "\"neutral\" | \"accent\" | \"success\" | \"warning\" | \"info\" | \"error\"",
        "required": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Tones",
        "code": "export const Tones = () => (\n  <div className=\"flex flex-wrap items-center gap-2\">\n    <Badge>默认</Badge>\n    <Badge tone=\"accent\">品牌</Badge>\n    <Badge tone=\"success\">已完成</Badge>\n    <Badge tone=\"warning\">待确认</Badge>\n    <Badge tone=\"info\">提示</Badge>\n    <Badge tone=\"error\">阻塞</Badge>\n  </div>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex items-center gap-2\">\n    <Badge size=\"sm\">小号</Badge>\n    <Badge size=\"md\">默认</Badge>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Card",
    "slug": "card",
    "category": "Content",
    "status": "stable",
    "since": "0.1.0",
    "description": "把相关内容放进一个有边界的表面；结构由 compound 部件表达。",
    "meta": {
      "name": "Card",
      "category": "Content",
      "status": "stable",
      "since": "0.1.0",
      "description": "把相关内容放进一个有边界的表面；结构由 compound 部件表达。",
      "whenToUse": "一组需要被看成整体的内容：项目、设置分组、摘要。",
      "whenNotToUse": [
        {
          "case": "只是页面分区，不需要边界",
          "useInstead": "Heading + Text + 间距"
        },
        {
          "case": "浮在页面上、可关闭的层",
          "useInstead": "Dialog"
        },
        {
          "case": "一条短状态",
          "useInstead": "Badge"
        }
      ],
      "variants": {},
      "parts": {
        "CardHeader": "标题与描述的容器。",
        "CardTitle": "卡片标题，渲染为 h3。",
        "CardDescription": "标题下的一行说明。",
        "CardContent": "主体内容。",
        "CardFooter": "底部动作区。"
      },
      "limits": {
        "nestedCards": "avoid",
        "shadow": "none"
      },
      "aliases": [
        "卡片",
        "Panel"
      ],
      "replaces": [
        "<div className=\"rounded border bg-white\">"
      ],
      "example": "<Card><CardHeader><CardTitle>项目</CardTitle></CardHeader><CardContent>…</CardContent></Card>",
      "tokens": [
        "--card-bg",
        "--card-fg",
        "--card-radius",
        "--border-default"
      ]
    },
    "props": [],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Card className=\"max-w-sm\">\n    <CardHeader>\n      <CardTitle>移动端改版</CardTitle>\n      <CardDescription>最近更新 3 分钟前</CardDescription>\n    </CardHeader>\n    <CardContent>三个进行中的任务，预计本周五完成。</CardContent>\n  </Card>\n);"
      },
      {
        "name": "WithFooter",
        "code": "export const WithFooter = () => (\n  <Card className=\"max-w-sm\">\n    <CardHeader>\n      <CardTitle>项目设置</CardTitle>\n      <CardDescription>修改后立即生效。</CardDescription>\n    </CardHeader>\n    <CardContent>成员、通知与权限。</CardContent>\n    <CardFooter>\n      <Button variant=\"tonal\" size=\"sm\">\n        查看\n      </Button>\n      <Button variant=\"text\" size=\"sm\">\n        取消\n      </Button>\n    </CardFooter>\n  </Card>\n);"
      }
    ]
  },
  {
    "name": "Chip",
    "slug": "chip",
    "category": "Content",
    "status": "stable",
    "since": "0.1.0",
    "description": "可选中、可选移除的筛选标记。",
    "meta": {
      "name": "Chip",
      "category": "Content",
      "status": "stable",
      "since": "0.1.0",
      "description": "可选中、可选移除的筛选标记。",
      "whenToUse": "筛选条件、已选标签、可切换的短选项。",
      "whenNotToUse": [
        {
          "case": "纯展示状态",
          "useInstead": "Badge"
        },
        {
          "case": "在页面之间切换",
          "useInstead": "Tabs"
        },
        {
          "case": "触发一次性动作",
          "useInstead": "Button"
        }
      ],
      "variants": {},
      "states": {
        "selected": "选中时使用 accent 容器色，并通过 aria-pressed 暴露状态。",
        "unselected": "未选中时是中性边框，不抢视觉。"
      },
      "limits": {
        "chars": 12,
        "touchTargetPx": 28,
        "removableNeedsLabel": true
      },
      "aliases": [
        "筛选标签",
        "Filter pill"
      ],
      "replaces": [
        "<button> 手写选中态背景"
      ],
      "example": "<Chip selected>已完成</Chip>",
      "tokens": [
        "--accent-container",
        "--accent-container-foreground",
        "--border-default",
        "--surface-default",
        "--content-secondary"
      ],
      "defaults": {
        "selected": false
      },
      "counterExample": "<Chip>进行中</Chip>"
    },
    "props": [
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Toggle state. Rendered as `aria-pressed`."
      },
      {
        "name": "onRemove",
        "type": "(() => void)",
        "required": false,
        "description": "When present, renders a separate remove button next to the chip label."
      },
      {
        "name": "removeLabel",
        "type": "string",
        "required": false,
        "defaultValue": "移除",
        "description": "Accessible name for the remove button. Defaults to a generic label."
      }
    ],
    "demos": [
      {
        "name": "Selectable",
        "code": "export const Selectable = () => {\n  const [selected, setSelected] = useState(true);\n  return (\n    <Chip selected={selected} onClick={() => setSelected((value) => !value)}>\n      已完成\n    </Chip>\n  );\n};"
      },
      {
        "name": "FilterRow",
        "code": "export const FilterRow = () => {\n  const [active, setActive] = useState<string[]>([\"进行中\"]);\n  const options = [\"全部\", \"进行中\", \"已归档\"];\n  return (\n    <div className=\"flex flex-wrap gap-2\">\n      {options.map((option) => (\n        <Chip\n          key={option}\n          selected={active.includes(option)}\n          onClick={() =>\n            setActive((current) =>\n              current.includes(option)\n                ? current.filter((value) => value !== option)\n                : [...current, option],\n            )\n          }\n        >\n          {option}\n        </Chip>\n      ))}\n    </div>\n  );\n};"
      },
      {
        "name": "Removable",
        "code": "export const Removable = () => {\n  const [visible, setVisible] = useState(true);\n  if (!visible) return null;\n  return (\n    <Chip selected onRemove={() => setVisible(false)} removeLabel=\"移除“设计评审”\">\n      设计评审\n    </Chip>\n  );\n};"
      }
    ]
  },
  {
    "name": "Dot",
    "slug": "dot",
    "category": "Content",
    "status": "stable",
    "since": "0.1.0",
    "description": "极小的状态圆点，默认纯装饰。",
    "meta": {
      "name": "Dot",
      "category": "Content",
      "status": "stable",
      "since": "0.1.0",
      "description": "极小的状态圆点，默认纯装饰。",
      "whenToUse": "列表行、时间线、在线状态等需要一个小色点的地方。",
      "whenNotToUse": [
        {
          "case": "需要文字说明状态",
          "useInstead": "Badge"
        },
        {
          "case": "需要用户操作",
          "useInstead": "Chip 或 Button"
        },
        {
          "case": "没有文字或 aria-label 解释颜色含义",
          "useInstead": "Badge（颜色不能是唯一信息）"
        }
      ],
      "variants": {},
      "tones": {
        "neutral": "未知或中性。",
        "accent": "品牌相关。",
        "success": "在线、正常。",
        "warning": "需要注意。",
        "info": "提示。",
        "error": "异常。"
      },
      "limits": {
        "colorOnlyInformation": "forbidden",
        "labelWhenMeaningful": true
      },
      "aliases": [
        "状态点",
        "Status dot"
      ],
      "replaces": [
        "<span className=\"size-2 rounded-full bg-green-500\">"
      ],
      "example": "<Dot tone=\"success\" label=\"在线\" />",
      "tokens": [
        "--content-tertiary",
        "--accent-base",
        "--success-base",
        "--warning-base",
        "--info-base",
        "--error-base"
      ],
      "defaults": {
        "tone": "neutral",
        "size": "md"
      },
      "counterExample": "<Dot tone=\"error\" />",
      "sizes": {
        "sm": "6px",
        "md": "8px"
      }
    },
    "props": [
      {
        "name": "tone",
        "type": "\"neutral\" | \"accent\" | \"success\" | \"warning\" | \"info\" | \"error\"",
        "required": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "description": "When provided, the dot becomes an image with this accessible name."
      }
    ],
    "demos": [
      {
        "name": "Tones",
        "code": "export const Tones = () => (\n  <div className=\"flex items-center gap-3\">\n    <Dot />\n    <Dot tone=\"accent\" />\n    <Dot tone=\"success\" />\n    <Dot tone=\"warning\" />\n    <Dot tone=\"info\" />\n    <Dot tone=\"error\" />\n  </div>\n);"
      },
      {
        "name": "WithLabel",
        "code": "export const WithLabel = () => <Dot tone=\"success\" label=\"在线\" />;"
      },
      {
        "name": "Inline",
        "code": "export const Inline = () => (\n  <span className=\"inline-flex items-center gap-2 text-body-sm text-content-secondary\">\n    <Dot tone=\"warning\" label=\"等待确认\" />\n    等待确认\n  </span>\n);"
      }
    ]
  },
  {
    "name": "Menu",
    "slug": "menu",
    "category": "Navigation",
    "status": "stable",
    "since": "0.1.0",
    "description": "附加在触发控件上的命令菜单；键盘导航与 typeahead 由底座负责。",
    "meta": {
      "name": "Menu",
      "category": "Navigation",
      "status": "stable",
      "since": "0.1.0",
      "description": "附加在触发控件上的命令菜单；键盘导航与 typeahead 由底座负责。",
      "whenToUse": "一组针对当前对象的次要动作，例如“重命名 / 复制 / 删除”。",
      "whenNotToUse": [
        {
          "case": "在几个互斥选项中选择一个值",
          "useInstead": "Select"
        },
        {
          "case": "页面级导航",
          "useInstead": "侧边栏链接或 Tabs"
        },
        {
          "case": "只有一个动作",
          "useInstead": "Button"
        }
      ],
      "variants": {},
      "parts": {
        "Menu.Trigger": "打开菜单的控件，支持 asChild。",
        "Menu.Content": "Portal + Positioner + Popup。",
        "Menu.Item": "一条命令；data-highlighted 表示键盘高亮。",
        "Menu.Group": "动作分组。",
        "Menu.GroupLabel": "分组标题。",
        "Menu.Separator": "分组之间的分隔线。"
      },
      "limits": {
        "items": 8,
        "nesting": "no-submenus-in-v0.1"
      },
      "aliases": [
        "Dropdown",
        "下拉菜单"
      ],
      "replaces": [
        "手写 popover + roving tabindex"
      ],
      "example": "<Menu><Menu.Trigger asChild><Button>更多</Button></Menu.Trigger><Menu.Content><Menu.Item>重命名</Menu.Item></Menu.Content></Menu>",
      "tokens": [
        "--surface-default",
        "--surface-muted",
        "--border-default",
        "--elevation-overlay-shadow",
        "--focus-ring"
      ],
      "counterExample": "<Menu><Menu.Trigger>状态</Menu.Trigger><Menu.Content><Menu.Item>已完成</Menu.Item></Menu.Content></Menu>"
    },
    "props": [
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the menu is initially open.\n\nTo render a controlled menu, use the `open` prop instead."
      },
      {
        "name": "loopFocus",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Whether to loop keyboard focus back to the first item\nwhen the end of the list is reached while using the arrow keys."
      },
      {
        "name": "highlightItemOnHover",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Whether moving the pointer over items should highlight them.\nDisabling this prop allows CSS `:hover` to be differentiated from the `:focus` (`data-highlighted`) state."
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Determines if the menu enters a modal state when open.\n- `true`: user interaction is limited to the menu: document page scroll is locked and and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean, eventDetails: MenuRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the menu is opened or closed."
      },
      {
        "name": "onOpenChangeComplete",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Event handler called after any animations complete when the menu is closed."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Whether the menu is currently open."
      },
      {
        "name": "orientation",
        "type": "undefined | \"horizontal\" | \"vertical\"",
        "required": false,
        "defaultValue": "'vertical'",
        "description": "The visual orientation of the menu.\nControls whether roving focus uses up/down or left/right arrow keys."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the component should ignore user interaction."
      },
      {
        "name": "closeParentOnEsc",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "When in a submenu, determines whether pressing the Escape key\ncloses the entire menu, or only the current child menu."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<MenuRootActions>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: When specified, the menu will not be unmounted when closed.\n   Instead, the `unmount` function must be called to unmount the menu manually.\n  Useful when the menu's animation is controlled by an external library.\n- `close`: When specified, the menu can be closed imperatively."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the popover is associated with.\nThis is useful in conjuntion with the `open` prop to create a controlled popover.\nThere's no need to specify this prop when the popover is uncontrolled (i.e. when the `open` prop is not set)."
      },
      {
        "name": "defaultTriggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the popover is associated with.\nThis is useful in conjuntion with the `defaultOpen` prop to create an initially open popover."
      },
      {
        "name": "handle",
        "type": "MenuHandle<Payload>",
        "required": false,
        "description": "A handle to associate the popover with a trigger.\nIf specified, allows external triggers to control the popover's open state."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<Payload>",
        "required": false,
        "description": "The content of the popover.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => {\n  const [last, setLast] = useState(\"未选择\");\n  return (\n    <div className=\"flex items-center gap-3\">\n      <Menu>\n        <Menu.Trigger asChild>\n          <Button variant=\"tonal\">更多操作</Button>\n        </Menu.Trigger>\n        <Menu.Content>\n          <Menu.Item onClick={() => setLast(\"重命名\")}>重命名</Menu.Item>\n          <Menu.Item onClick={() => setLast(\"复制链接\")}>复制链接</Menu.Item>\n          <Menu.Separator />\n          <Menu.Item onClick={() => setLast(\"删除\")}>删除</Menu.Item>\n        </Menu.Content>\n      </Menu>\n      <span className=\"text-body-sm text-content-secondary\">上次：{last}</span>\n    </div>\n  );\n};"
      },
      {
        "name": "Grouped",
        "code": "export const Grouped = () => (\n  <Menu>\n    <Menu.Trigger asChild>\n      <Button variant=\"outlined\">项目设置</Button>\n    </Menu.Trigger>\n    <Menu.Content>\n      <Menu.Group>\n        <Menu.GroupLabel>常规</Menu.GroupLabel>\n        <Menu.Item>重命名</Menu.Item>\n        <Menu.Item>归档</Menu.Item>\n      </Menu.Group>\n      <Menu.Separator />\n      <Menu.Group>\n        <Menu.GroupLabel>危险操作</Menu.GroupLabel>\n        <Menu.Item>删除</Menu.Item>\n      </Menu.Group>\n    </Menu.Content>\n  </Menu>\n);"
      }
    ]
  },
  {
    "name": "Tabs",
    "slug": "tabs",
    "category": "Navigation",
    "status": "stable",
    "since": "0.1.0",
    "description": "在同级视图之间切换；roving tabindex 与 aria-controls 由底座负责。",
    "meta": {
      "name": "Tabs",
      "category": "Navigation",
      "status": "stable",
      "since": "0.1.0",
      "description": "在同级视图之间切换；roving tabindex 与 aria-controls 由底座负责。",
      "whenToUse": "同一对象下的并列视图，例如“日常 / 周报”。",
      "whenNotToUse": [
        {
          "case": "页面之间的导航",
          "useInstead": "路由链接"
        },
        {
          "case": "一次只选一个筛选值",
          "useInstead": "Chip 或 Select"
        },
        {
          "case": "需要同时展示两组内容",
          "useInstead": "并排的 Card"
        }
      ],
      "variants": {
        "filled": "分段控件外观，适合 2-4 个短标签。",
        "underlined": "下划线外观，适合内容型页面。"
      },
      "sizes": {},
      "states": {
        "active": "data-active 由底座设置，不要手写选中态。"
      },
      "limits": {
        "tabs": 6,
        "labelChars": 10,
        "deepLink": "use-value"
      },
      "aliases": [
        "分段控件",
        "Segmented control"
      ],
      "replaces": [
        "手写 aria-selected + 键盘方向键"
      ],
      "example": "<Tabs defaultValue=\"daily\" variant=\"filled\"><Tabs.List><Tabs.Tab value=\"daily\">日常</Tabs.Tab></Tabs.List><Tabs.Panel value=\"daily\">…</Tabs.Panel></Tabs>",
      "tokens": [
        "--surface-muted",
        "--surface-default",
        "--accent-base",
        "--content-secondary",
        "--focus-ring"
      ],
      "defaults": {
        "variant": "filled"
      },
      "counterExample": "<Tabs.Tab value=\"/settings\">设置</Tabs.Tab>"
    },
    "props": [
      {
        "name": "className",
        "type": "string | ((state: TabsRootState) => string)",
        "required": false,
        "description": "CSS class applied to the element, or a function that\nreturns a class based on the component’s state."
      },
      {
        "name": "defaultValue",
        "type": "any",
        "required": false,
        "defaultValue": "0",
        "description": "The default value. Use when the component is not controlled.\nWhen the value is `null`, no Tab will be active."
      },
      {
        "name": "value",
        "type": "any",
        "required": false,
        "description": "The value of the currently active `Tab`. Use when the component is controlled.\nWhen the value is `null`, no Tab will be active."
      },
      {
        "name": "orientation",
        "type": "undefined | \"horizontal\" | \"vertical\"",
        "required": false,
        "defaultValue": "'horizontal'",
        "description": "The component orientation (layout flow direction)."
      },
      {
        "name": "onValueChange",
        "type": "((value: any, eventDetails: BaseUIChangeEventDetail<\"none\", { activationDirection: TabsTabActivationDirection; }>) => void)",
        "required": false,
        "description": "Callback invoked when new value is being set."
      },
      {
        "name": "render",
        "type": "ReactElement<Record<string, unknown>, string | JSXElementConstructor<any>> | ComponentRenderFn<HTMLProps<any>, TabsRootState>",
        "required": false,
        "description": "Allows you to replace the component’s HTML element\nwith a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render."
      },
      {
        "name": "variant",
        "type": "undefined | \"filled\" | \"underlined\"",
        "required": false,
        "defaultValue": "filled",
        "description": "Visual treatment of the tab list."
      }
    ],
    "demos": [
      {
        "name": "Filled",
        "code": "export const Filled = () => (\n  <Tabs defaultValue=\"daily\" variant=\"filled\">\n    <Tabs.List>\n      <Tabs.Tab value=\"daily\">日常工作</Tabs.Tab>\n      <Tabs.Tab value=\"weekly\">周报月报</Tabs.Tab>\n    </Tabs.List>\n    <Tabs.Panel value=\"daily\">今天有三个待办，两个已完成。</Tabs.Panel>\n    <Tabs.Panel value=\"weekly\">本周完成 12 项，较上周多 3 项。</Tabs.Panel>\n  </Tabs>\n);"
      },
      {
        "name": "Underlined",
        "code": "export const Underlined = () => (\n  <Tabs defaultValue=\"overview\" variant=\"underlined\">\n    <Tabs.List>\n      <Tabs.Tab value=\"overview\">概览</Tabs.Tab>\n      <Tabs.Tab value=\"members\">成员</Tabs.Tab>\n      <Tabs.Tab value=\"settings\">设置</Tabs.Tab>\n    </Tabs.List>\n    <Tabs.Panel value=\"overview\">项目概览。</Tabs.Panel>\n    <Tabs.Panel value=\"members\">成员列表。</Tabs.Panel>\n    <Tabs.Panel value=\"settings\">项目设置。</Tabs.Panel>\n  </Tabs>\n);"
      }
    ]
  },
  {
    "name": "Dialog",
    "slug": "dialog",
    "category": "Overlays",
    "status": "stable",
    "since": "0.1.0",
    "description": "模态对话框：焦点陷阱、Escape、滚动锁定与 aria-modal 由底座负责。",
    "meta": {
      "name": "Dialog",
      "category": "Overlays",
      "status": "stable",
      "since": "0.1.0",
      "description": "模态对话框：焦点陷阱、Escape、滚动锁定与 aria-modal 由底座负责。",
      "whenToUse": "需要用户确认、补充信息或完成一个打断式任务。",
      "whenNotToUse": [
        {
          "case": "只是一条不需要回应的提示",
          "useInstead": "Toast"
        },
        {
          "case": "一个不打断上下文的浮层",
          "useInstead": "Popover（Phase C）或 Menu"
        },
        {
          "case": "页面之间的导航",
          "useInstead": "路由 <Link>"
        }
      ],
      "variants": {},
      "parts": {
        "Dialog.Trigger": "打开对话框的控件，支持 asChild。",
        "Dialog.Content": "Portal + Backdrop + Popup 的组合。",
        "Dialog.Title": "必填标题，成为对话框的无障碍名称。",
        "Dialog.Description": "说明文字，关联为 aria-describedby。",
        "Dialog.Close": "关闭控件，支持 asChild。",
        "Dialog.Footer": "底部动作区。"
      },
      "limits": {
        "title": "required",
        "filledButtons": 1,
        "escapeCloses": true
      },
      "aliases": [
        "Modal",
        "弹窗"
      ],
      "replaces": [
        "手写 role=dialog + focus trap"
      ],
      "example": "<Dialog><Dialog.Trigger asChild><Button>删除</Button></Dialog.Trigger><Dialog.Content><Dialog.Title>确认删除？</Dialog.Title></Dialog.Content></Dialog>",
      "tokens": [
        "--scrim",
        "--surface-default",
        "--border-default",
        "--elevation-overlay-shadow",
        "--focus-ring"
      ],
      "counterExample": "<Dialog.Content>此操作不可撤销。</Dialog.Content>"
    },
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Whether the dialog is currently open."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the dialog is initially open.\n\nTo render a controlled dialog, use the `open` prop instead."
      },
      {
        "name": "modal",
        "type": "boolean | \"trap-focus\"",
        "required": false,
        "defaultValue": "true",
        "description": "Determines if the dialog enters a modal state when open.\n- `true`: user interaction is limited to just the dialog: focus is trapped, document page scroll is locked, and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed.\n- `'trap-focus'`: focus is trapped inside the dialog, but document page scroll is not locked and pointer interactions outside of it remain enabled."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean, eventDetails: DialogRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the dialog is opened or closed."
      },
      {
        "name": "onOpenChangeComplete",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Event handler called after any animations complete when the dialog is opened or closed."
      },
      {
        "name": "disablePointerDismissal",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Determines whether the dialog should close on outside clicks."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<DialogRootActions>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: When specified, the dialog will not be unmounted when closed.\nInstead, the `unmount` function must be called to unmount the dialog manually.\nUseful when the dialog's animation is controlled by an external library."
      },
      {
        "name": "handle",
        "type": "DialogHandle<Payload>",
        "required": false,
        "description": "A handle to associate the popover with a trigger.\nIf specified, allows external triggers to control the popover's open state.\nCan be created with the Dialog.createHandle() method."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<Payload>",
        "required": false,
        "description": "The content of the dialog.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the dialog is associated with.\nThis is useful in conjuntion with the `open` prop to create a controlled dialog.\nThere's no need to specify this prop when the popover is uncontrolled (i.e. when the `open` prop is not set)."
      },
      {
        "name": "defaultTriggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the dialog is associated with.\nThis is useful in conjunction with the `defaultOpen` prop to create an initially open dialog."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Dialog>\n    <Dialog.Trigger asChild>\n      <Button variant=\"tonal\">打开对话框</Button>\n    </Dialog.Trigger>\n    <Dialog.Content>\n      <Dialog.Title>关于 bdesign</Dialog.Title>\n      <Dialog.Description>\n        bdesign 把 token、组件契约和文档放在同一个仓库里，并用一条命令验证它们没有漂移。\n      </Dialog.Description>\n      <Dialog.Footer>\n        <Dialog.Close asChild>\n          <Button variant=\"text\">关闭</Button>\n        </Dialog.Close>\n      </Dialog.Footer>\n    </Dialog.Content>\n  </Dialog>\n);"
      },
      {
        "name": "Destructive",
        "code": "export const Destructive = () => (\n  <Dialog>\n    <Dialog.Trigger asChild>\n      <Button variant=\"text\">删除项目</Button>\n    </Dialog.Trigger>\n    <Dialog.Content>\n      <Dialog.Title>确认删除？</Dialog.Title>\n      <Dialog.Description>此操作不可撤销，项目内的任务会一并删除。</Dialog.Description>\n      <Dialog.Footer>\n        <Dialog.Close asChild>\n          <Button variant=\"text\">取消</Button>\n        </Dialog.Close>\n        <Button variant=\"filled\">删除</Button>\n      </Dialog.Footer>\n    </Dialog.Content>\n  </Dialog>\n);"
      }
    ]
  },
  {
    "name": "Toast",
    "slug": "toast",
    "category": "Feedback",
    "status": "stable",
    "since": "0.1.0",
    "description": "非阻塞的短暂通知；live region、暂停与滑动关闭由底座负责。",
    "meta": {
      "name": "Toast",
      "category": "Feedback",
      "status": "stable",
      "since": "0.1.0",
      "description": "非阻塞的短暂通知；live region、暂停与滑动关闭由底座负责。",
      "whenToUse": "动作完成后的一次性确认，或不需要用户立即处理的问题。",
      "whenNotToUse": [
        {
          "case": "必须让用户确认或补充信息",
          "useInstead": "Dialog"
        },
        {
          "case": "页面上常驻的状态",
          "useInstead": "Badge 或 Banner（Phase C）"
        },
        {
          "case": "表单字段错误",
          "useInstead": "Field 的 error"
        }
      ],
      "variants": {},
      "parts": {
        "Toast.Provider": "放在应用根部；包含 viewport 与 live region。",
        "Toast.useToast": "返回 add / close / update / promise。",
        "Toast.Action": "可选的操作按钮。"
      },
      "limits": {
        "visible": 3,
        "timeoutMs": 5000,
        "textChars": 60
      },
      "aliases": [
        "通知",
        "Snackbar"
      ],
      "replaces": [
        "手写 role=status + 定时器"
      ],
      "example": "<Toast.Provider><App /></Toast.Provider>；const toast = Toast.useToast(); toast.add({ title: \"已保存\" })",
      "tokens": [
        "--surface-default",
        "--border-default",
        "--elevation-overlay-shadow",
        "--content-primary",
        "--content-secondary",
        "--focus-ring"
      ]
    },
    "props": [
      {
        "name": "timeout",
        "type": "number",
        "required": false,
        "description": "Default auto-dismiss delay in ms. 0 keeps the toast until closed."
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "description": "Maximum number of visible toasts."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <Toast.Provider>\n    <ToastTrigger />\n  </Toast.Provider>\n);"
      }
    ]
  }
];

export const categories: { name: string; components: string[] }[] = [
  {
    "name": "Typography",
    "components": [
      "heading",
      "text"
    ]
  },
  {
    "name": "Actions",
    "components": [
      "button",
      "icon-button"
    ]
  },
  {
    "name": "Forms",
    "components": [
      "field",
      "input",
      "select",
      "textarea"
    ]
  },
  {
    "name": "Content",
    "components": [
      "avatar",
      "badge",
      "card",
      "chip",
      "dot"
    ]
  },
  {
    "name": "Navigation",
    "components": [
      "menu",
      "tabs"
    ]
  },
  {
    "name": "Overlays",
    "components": [
      "dialog"
    ]
  },
  {
    "name": "Feedback",
    "components": [
      "toast"
    ]
  }
];

export function getEntry(slug: string): RegistryEntry | undefined {
  return registry.find((entry) => entry.slug === slug);
}
