// GENERATED FILE - run `pnpm --filter @bignosecss/docs registry` after changing component metadata.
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
        "display": "48/56，落地页主标题。",
        "xl": "32/40，大区块标题。",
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
        "--text-display-lg",
        "--text-headline-xl",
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
        "type": "\"display\" | \"xl\" | \"lg\" | \"md\" | \"sm\"",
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
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={2} size=\"display\">\n      48/56\n    </Heading>\n    <Heading level={2} size=\"xl\">\n      32/40\n    </Heading>\n    <Heading level={2} size=\"lg\">\n      24/32\n    </Heading>\n    <Heading level={2} size=\"md\">\n      18/28\n    </Heading>\n    <Heading level={2} size=\"sm\">\n      16/24\n    </Heading>\n  </div>\n);"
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
        "xs": "28px 高的行内引用、密集消息工具栏；不要用于主操作。",
        "sm": "紧凑工具栏",
        "md": "默认",
        "lg": "页头主操作"
      },
      "limits": {
        "labelChars": 16,
        "filledPerView": 1,
        "children": "text-only",
        "minTouchTargetPx": 48,
        "xsMinTouchTargetPx": 28,
        "xsUse": "inline citations and dense message toolbars only; never a primary action"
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
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\"",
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
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-wrap items-center gap-3\">\n    <Button size=\"xs\">行内</Button>\n    <Button size=\"sm\">小</Button>\n    <Button size=\"md\">默认</Button>\n    <Button size=\"lg\">大</Button>\n  </div>\n);"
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
        "code": "export const Inline = () => (\n  <span className=\"inline-flex items-center gap-2 text-body-sm text-content-secondary\">\n    <Dot tone=\"warning\" />\n    等待确认\n  </span>\n);"
      }
    ]
  },
  {
    "name": "AskUserQuestion",
    "slug": "ask-user-question",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "Agent 对话中的提问卡片：逐题呈现单选、多选与自由输入，带进度、跳过、收起和显式提交。",
    "meta": {
      "name": "AskUserQuestion",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "Agent 对话中的提问卡片：逐题呈现单选、多选与自由输入，带进度、跳过、收起和显式提交。",
      "whenToUse": "Agent 需要用户确认方向、偏好或补充信息，并希望把答案作为一次批量回复提交时。",
      "whenNotToUse": [
        {
          "case": "只需要一次性的允许或拒绝确认",
          "useInstead": "ChatApproval"
        },
        {
          "case": "只需要一个独立的单行文本输入",
          "useInstead": "Input 或 Textarea"
        },
        {
          "case": "只是展示静态选项列表，不需要提交答案",
          "useInstead": "Card + Chip"
        }
      ],
      "variants": {},
      "states": {
        "idle": "等待回答。单选在非最后一题选择后 200ms 自动进入下一题，最后一题保留显式提交。",
        "selected": "选项选中：accent.container 表面、accent.base 指示器，行内文字切到 accent.container-foreground。",
        "multi": "multiSelect 题使用原生 checkbox 与方形指示器；单选用原生 radio 与圆形指示器。",
        "custom": "自由输入行与选项同高；单选时替换已选选项，多选时与已选项并存。",
        "skipped": "Skip 将当前题记为 skipped；最后一题跳过或提交时带上全部答案。",
        "submitting": "submitting 禁用所有控件并在表单上标记 aria-busy。",
        "collapsed": "收起后只保留标题行与截断的题目；题体使用 hidden 离开 Tab 顺序与无障碍树。",
        "incomplete": "未回答就按 Next / Submit 时在 role=status 提示并把焦点送回第一个控件。",
        "reduced-motion": "选项颜色过渡与收起箭头旋转立即完成；不改变布局属性。"
      },
      "parts": {
        "header": "眉标、题号进度、收起与关闭按钮。",
        "question": "fieldset + legend；可选 detail 说明放在题干下方。",
        "options": "原生 radio / checkbox 输入包裹在整行 label 中；描述通过 aria-describedby 关联。",
        "custom": "有选项时是行内 Other 输入，无选项时是带可见标签的 Textarea。",
        "footer": "Skip（text）、Back（outlined）、Next / Send answer（filled）与状态播报。"
      },
      "limits": {
        "questions": "至少传入一个问题；questions 的 id 序列变化时清空草稿。",
        "optionCount": "每题前 9 个选项支持数字键 1–9 快捷键并显示提示。",
        "filledPerView": 1,
        "autoAdvance": "只在单选且不是最后一题时自动前进；焦点在文本输入框内不拦截数字键。",
        "recommended": "recommended 只显示 Recommended 徽标，不会自动选中选项。",
        "width": "卡片占满容器，最大宽度 28rem。",
        "height": "收起与展开即时完成，不播放高度动画。"
      },
      "aliases": [
        "question prompt",
        "clarifying question",
        "user input",
        "pending question"
      ],
      "replaces": [
        "手写 question form",
        "手写选项卡片"
      ],
      "example": "<AskUserQuestion label=\"Agent question\" questions={questions} onSubmit={handleAnswers} />",
      "counterExample": "<AskUserQuestion questions={questions} />（label 必填；表单没有无障碍名称）",
      "tokens": [
        "--surface-default",
        "--surface-raised",
        "--border-default",
        "--border-control",
        "--content-primary",
        "--content-secondary",
        "--accent-base",
        "--accent-foreground",
        "--accent-container",
        "--accent-container-foreground",
        "--error-base",
        "--focus-ring",
        "--rounded-sm",
        "--rounded-md",
        "--rounded-lg",
        "--rounded-full",
        "--text-body-lg",
        "--text-body-md",
        "--text-body-sm",
        "--text-label-md",
        "--text-label-sm",
        "--text-caption",
        "--font-mono",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "questions",
        "type": "AskUserQuestionItem[]",
        "required": true,
        "description": "Questions to ask, in order."
      },
      {
        "name": "onSubmit",
        "type": "(answers: AskUserQuestionAnswer[]) => void",
        "required": true,
        "description": "Called with one answer per question when the last step is submitted."
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the question form. Required."
      },
      {
        "name": "onDismiss",
        "type": "(() => void)",
        "required": false,
        "description": "Shows a dismiss control that calls this handler."
      },
      {
        "name": "submitting",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disables every control and marks the form busy while the answer is sent."
      },
      {
        "name": "questionIndex",
        "type": "number",
        "required": false,
        "description": "Controlled active question index."
      },
      {
        "name": "defaultQuestionIndex",
        "type": "number",
        "required": false,
        "defaultValue": "0",
        "description": "Initial active question index when uncontrolled. Defaults to 0."
      },
      {
        "name": "onQuestionIndexChange",
        "type": "((index: number) => void)",
        "required": false,
        "description": "Called when the active question changes."
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "required": false,
        "description": "Controlled collapsed state."
      },
      {
        "name": "defaultCollapsed",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Start collapsed to a one-line header summary."
      },
      {
        "name": "onCollapsedChange",
        "type": "((collapsed: boolean) => void)",
        "required": false,
        "description": "Called when the card collapses or expands."
      },
      {
        "name": "submitLabel",
        "type": "string",
        "required": false,
        "description": "Label of the final submit action. Defaults to \"Send answer\" or \"Send answers\"."
      },
      {
        "name": "nextLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Next",
        "description": "Label of the button that advances to the next question. Defaults to \"Next\"."
      },
      {
        "name": "backLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Back",
        "description": "Label of the button that returns to the previous question. Defaults to \"Back\"."
      },
      {
        "name": "skipLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Skip",
        "description": "Label of the action that skips the current question. Defaults to \"Skip\"."
      },
      {
        "name": "dismissLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Dismiss question",
        "description": "Accessible name of the dismiss IconButton. Defaults to \"Dismiss question\"."
      },
      {
        "name": "collapseLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Collapse question",
        "description": "Accessible name of the collapse IconButton. Defaults to \"Collapse question\"."
      },
      {
        "name": "expandLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Expand question",
        "description": "Accessible name of the expand IconButton. Defaults to \"Expand question\"."
      },
      {
        "name": "otherLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Other answer",
        "description": "Accessible label for the inline free-text row."
      },
      {
        "name": "answerLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Your answer",
        "description": "Visible label for a free-text-only question."
      },
      {
        "name": "incompleteMessage",
        "type": "string",
        "required": false,
        "defaultValue": "Choose an option or write an answer first.",
        "description": "Announced when Next or Submit is pressed before the question is answered."
      }
    ],
    "demos": [
      {
        "name": "SingleChoice",
        "code": "export const SingleChoice = () => {\n  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);\n  const [dismissed, setDismissed] = useState(false);\n\n  if (dismissed) {\n    return (\n      <Card className=\"flex w-full max-w-md flex-col items-start gap-3 p-4\">\n        <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n          Question dismissed. The agent keeps going without an answer.\n        </Text>\n        <Button variant=\"outlined\" size=\"sm\" onClick={() => setDismissed(false)}>\n          Ask again\n        </Button>\n      </Card>\n    );\n  }\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <AskUserQuestion\n      label=\"Battery angle question\"\n      questions={ANGLE_QUESTIONS}\n      onSubmit={setAnswers}\n      onDismiss={() => setDismissed(true)}\n    />\n  );\n};\n\nconst CAMPAIGN_QUESTIONS: AskUserQuestionItem[] = [\n  {\n    id: \"channel\",\n    header: \"Channel\",\n    question: \"Which channel should lead the campaign?\",\n    options: [\n      {\n        label: \"Newsletter\",\n        description: \"Warmer audience; the fastest way to test an angle.\",\n        recommended: true,\n      },\n      {\n        label: \"YouTube\",\n        description: \"Higher reach, slower to produce.\",\n      },\n      {\n        label: \"Instagram\",\n        description: \"Visual proof needs photos from real riders.\",\n      },\n    ],\n    customPlaceholder: \"Other channel…\",\n  },\n  {\n    id: \"topics\",\n    header: \"Topics\",\n    question: \"Which topics should the drafts cover?\",\n    detail: \"Select all that apply, or add a topic of your own.\",\n    multiSelect: true,\n    options: [\n      {\n        label: \"Battery life in cold weather\",\n        description: \"Mechanism, data, and a short buying checklist.\",\n      },\n      { label: \"Charging habits\", description: \"When and how often to top up.\" },\n      { label: \"Repair costs\", description: \"What parts fail and what they cost.\" },\n    ],\n    customPlaceholder: \"Other topic…\",\n  },\n];"
      },
      {
        "name": "MultipleQuestions",
        "code": "export const MultipleQuestions = () => {\n  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <AskUserQuestion\n      label=\"Campaign questions\"\n      questions={CAMPAIGN_QUESTIONS}\n      onSubmit={setAnswers}\n    />\n  );\n};\n\nconst BRIEF_QUESTIONS: AskUserQuestionItem[] = [\n  {\n    id: \"next\",\n    header: \"Follow-up\",\n    question: \"What should I prioritize in the next pass?\",\n    detail: \"Add any constraints, people, or sources I should keep in mind.\",\n    customPlaceholder: \"e.g. Focus on European commuters\",\n  },\n];"
      },
      {
        "name": "FreeText",
        "code": "export const FreeText = () => {\n  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <AskUserQuestion\n      label=\"Research brief question\"\n      questions={BRIEF_QUESTIONS}\n      onSubmit={setAnswers}\n    />\n  );\n};"
      }
    ]
  },
  {
    "name": "Chat",
    "slug": "chat",
    "category": "Conversation",
    "status": "stable",
    "since": "0.3.0",
    "description": "Agent 对话的布局、消息、输入、状态、工具与产物组件家族。",
    "meta": {
      "name": "Chat",
      "category": "Conversation",
      "status": "stable",
      "since": "0.3.0",
      "description": "Agent 对话的布局、消息、输入、状态、工具与产物组件家族。",
      "whenToUse": "构建一个有流式回答、工具调用、引用和产物的 agent 对话界面。",
      "whenNotToUse": [
        {
          "case": "只是展示一段静态聊天记录截图",
          "useInstead": "Card + Text"
        },
        {
          "case": "需要全屏的富文本编辑器",
          "useInstead": "Textarea 或应用自己的编辑器"
        },
        {
          "case": "只需要一次性的通知",
          "useInstead": "Toast"
        }
      ],
      "variants": {
        "user": "ChatMessage.from：用户消息，右对齐、raised 表面。",
        "assistant": "ChatMessage.from：助手消息，默认的表面与边框。",
        "system": "ChatMessage.from：系统提示，居中、无气泡。",
        "complete": "ChatMessage.state：完成态。",
        "streaming": "ChatMessage.state：生成中，气泡标记 aria-busy。",
        "error": "ChatMessage.state / ChatStatus.state / 工具状态：失败；保留已有文本并使用 error 色。",
        "idle": "ChatApproval.result：空闲或等待授权。",
        "approved": "ChatApproval.result：已允许，结果用 role=status 播报。",
        "denied": "ChatApproval.result：已拒绝，结果用 role=status 播报。",
        "dots": "ChatStatus.variant：三点等待循环。",
        "shimmer": "ChatStatus.variant：状态词扫光。",
        "ticker": "ChatStatus.variant：带秒数的计时器。",
        "phase": "ChatStatus.variant：阶段名，用 swap-out / swap-in 交叉淡化。",
        "thinking": "ChatStatus.state：思考中。",
        "working": "ChatStatus.state：执行中。",
        "done": "ChatMessage.state / ChatStatus.state / 工具状态：完成，停止循环。",
        "fade": "ChatStreamingText.variant：新块按 stream-in 淡入。",
        "caret": "ChatStreamingText.variant：流式文本末尾的方块光标。",
        "typewriter": "ChatStreamingText.variant：短句逐字显示。",
        "markdown": "ChatStreamingText.variant：已提交的 markdown 片段。",
        "queued": "工具状态：等待执行。",
        "running": "工具状态：正在执行，显示旋转弧。",
        "push": "ChatArtifactPanel.mode：挤压主列，保留上下文。",
        "overlay": "ChatArtifactPanel.mode：覆盖在主列上，使用 overlay 阴影。"
      },
      "states": {
        "streaming": "新 markdown 块用 stream-in；块内继续增长的文字不重复动画。",
        "error": "保留已生成的部分，在行内给出 Retry。",
        "actionsOpen": "受控展开消息操作；不传时由 hover / focus 控制，隐藏时 inert。",
        "reduced-motion": "循环停止、相位即时替换、流式文本直接显示完整内容。"
      },
      "parts": {
        "Chat": "布局根：flex min-h-0 flex-col gap-3。",
        "ChatMessageList": "可聚焦的滚动区域（role=region）；stickToBottom 时提供 Jump to latest。",
        "ChatMessage": "语义 from、state、actionsOpen、actions 与 onRetry。",
        "ChatCitation": "全圆角引用胶囊 + 悬停/聚焦来源卡（elevation-overlay）。",
        "ChatMessageRail": "72px 消息迷你地图：每条用户消息 24×2px 刻度，悬停/键盘预览后跳转。",
        "ChatToolCall": "Base UI Collapsible；展开即时布局，只动 opacity/translate。",
        "ChatToolTimeline": "带竖轨的有序工具行；running → done 使用 swap token 交叉淡化。",
        "ChatApproval": "内联授权卡；Allow / Deny 两个等权动作。",
        "ChatStatus": "dots / shimmer / ticker / phase，状态词必填。",
        "ChatStreamingText": "fade / caret / typewriter / markdown 四种流式呈现。",
        "ChatArtifactPanel": "push / overlay 产物面板；push 用 scope View Transition 重排，面板本身用 translate。"
      },
      "limits": {
        "messageActions": "固定行高；隐藏时 inert；不得改变气泡高度。",
        "filledPerView": 1,
        "citationPill": "内联胶囊，标签不超过 12 字符；来源卡不是可聚焦的第二个动作。",
        "statusWord": "loops 必须和状态词成对出现。",
        "messageRail": "少于两条消息不显示；预览卡不抢焦点，pointer: coarse 下隐藏。",
        "durations": "不允许传入任意 duration；节奏只能来自 motion token。",
        "panelFocus": "用户触发开关时把焦点送到面板或主列。"
      },
      "aliases": [
        "conversation",
        "agent chat",
        "transcript"
      ],
      "replaces": [
        "手写 role=region 滚动区",
        "手写 button 图标发送键",
        "手写 citation popover"
      ],
      "example": "<Chat><ChatMessageList label=\"Conversation\"><ChatMessage from=\"assistant\">…</ChatMessage></ChatMessageList><ChatComposer label=\"Message\" value={value} onValueChange={setValue} onSubmit={send} /></Chat>",
      "counterExample": "<button onClick={send}><svg aria-hidden=\"true\" /></button>（图标按钮没有无障碍名称）",
      "tokens": [
        "--surface-default",
        "--surface-raised",
        "--surface-muted",
        "--border-default",
        "--border-strong",
        "--content-primary",
        "--content-secondary",
        "--accent-base",
        "--accent-container",
        "--accent-container-foreground",
        "--success-base",
        "--error-base",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--rounded-full",
        "--motion-state-change-duration",
        "--motion-stream-in-duration",
        "--motion-swap-out-duration",
        "--motion-swap-in-duration",
        "--motion-row-in-duration",
        "--motion-panel-duration",
        "--motion-spin-duration",
        "--motion-shimmer-duration",
        "--motion-skeleton-duration",
        "--motion-typing-dots-duration",
        "--motion-typing-dots-delay",
        "--motion-caret-blink-duration",
        "--motion-typewriter-duration",
        "--motion-markdown-flash-duration",
        "--motion-shake-duration"
      ]
    },
    "props": [],
    "demos": [
      {
        "name": "Conversation",
        "code": "export const Conversation = () => {\n  const [value, setValue] = useState(\"Summarize the battery research\");\n\n  return (\n    <Chat className=\"w-full max-w-md\">\n      <ChatMessageList label=\"Conversation\" className=\"h-64\">\n        <ChatMessage from=\"user\">What is the strongest angle for Wrenfield?</ChatMessage>\n        <ChatMessage\n          from=\"assistant\"\n          actions={\n            <>\n              <Button variant=\"text\" size=\"xs\">\n                Copy\n              </Button>\n              <Button variant=\"text\" size=\"xs\">\n                Retry\n              </Button>\n              <Button variant=\"text\" size=\"xs\">\n                Good\n              </Button>\n            </>\n          }\n        >\n          Battery life is the strongest angle. I drafted three ads around it.\n        </ChatMessage>\n        <ChatMessage from=\"assistant\" state=\"streaming\">\n          Prompt volumes exceed 5,000 a week\n        </ChatMessage>\n      </ChatMessageList>\n      <ChatComposer\n        label=\"Message\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => setValue(\"\")}\n      />\n    </Chat>\n  );\n};"
      },
      {
        "name": "Citations",
        "code": "export const Citations = () => (\n  <p className=\"max-w-md text-body-sm leading-6 text-content-primary\">\n    Battery life{\" \"}\n    <ChatCitation\n      label=\"Source 1: wrenfield.com\"\n      domain=\"wrenfield.com\"\n      title=\"E-bike battery life and health: the 2026 buyer guide\"\n    >\n      1\n    </ChatCitation>{\" \"}\n    is the strongest angle for Wrenfield.\n  </p>\n);"
      },
      {
        "name": "ToolCalls",
        "code": "export const ToolCalls = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-2\">\n    <ChatToolCall title=\"Searched the web\" status=\"done\" meta=\"12 results\" defaultOpen>\n      <ul className=\"flex flex-col gap-2\">\n        <li>\n          <b className=\"font-medium text-content-primary\">wrenfield.com</b> — Battery life guide\n        </li>\n        <li>\n          <b className=\"font-medium text-content-primary\">ebike-review.com</b> — Range in cold\n          weather\n        </li>\n        <li>\n          <b className=\"font-medium text-content-primary\">reddit.com</b> — r/ebikes battery thread\n        </li>\n      </ul>\n    </ChatToolCall>\n    <ChatToolCall title=\"Scrubbing YouTube videos\" status=\"running\" meta=\"3 sources\" />\n  </div>\n);"
      },
      {
        "name": "ToolTimeline",
        "code": "export const ToolTimeline = () => (\n  <DemoPlayback>\n    <ChatToolTimeline\n      label=\"Tool activity\"\n      heading=\"Running 2 tools\"\n      className=\"max-w-md\"\n      items={[\n        { id: \"brainstorm\", title: \"Brainstorm capabilities\", status: \"done\" },\n        { id: \"youtube\", title: \"Scrubbing YouTube videos\", status: \"running\" },\n        { id: \"draft\", title: \"Writing capabilities\", status: \"queued\" },\n      ]}\n    />\n  </DemoPlayback>\n);"
      },
      {
        "name": "Approval",
        "code": "export const Approval = () => {\n  const [result, setResult] = useState<\"idle\" | \"approved\" | \"denied\">(\"idle\");\n\n  return (\n    <ChatApproval\n      title=\"Publish 3 drafts to Wrenfield?\"\n      description=\"This makes them public on your blog and newsletter.\"\n      result={result}\n      onAllow={() => setResult(\"approved\")}\n      onDeny={() => setResult(\"denied\")}\n    />\n  );\n};"
      },
      {
        "name": "Status",
        "code": "export const Status = () => (\n  <DemoPlayback>\n    <div className=\"flex flex-col gap-3\">\n      <ChatStatus variant=\"dots\" label=\"Assistant is thinking\" />\n      <ChatStatus variant=\"shimmer\" label=\"Thinking about your request…\" />\n      <ChatStatus variant=\"ticker\" label=\"Working 3s\" state=\"working\" />\n      <ChatStatus variant=\"phase\" label=\"Reading 3 sources\" state=\"working\" />\n      <ChatStatus variant=\"ticker\" label=\"Worked for 12s\" state=\"done\" />\n      <ChatStatus variant=\"phase\" label=\"The request failed\" state=\"error\" />\n    </div>\n  </DemoPlayback>\n);"
      },
      {
        "name": "Streaming",
        "code": "export const Streaming = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-4\">\n    <ChatStreamingText\n      variant=\"fade\"\n      blocks={[\n        \"Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.\",\n        \"Prompt volumes exceed 5,000 a week, so it is a good one to focus on.\",\n      ]}\n    />\n    <ChatStreamingText variant=\"caret\" text=\"I pulled the top 25 videos\" streaming />\n    <ChatStreamingText variant=\"typewriter\" text=\"I can help with that. Let me pull the numbers.\" />\n    <ChatStreamingText\n      variant=\"markdown\"\n      segments={[\n        { id: \"lead\", content: \"The strongest angle is \" },\n        { id: \"commit\", content: \"battery life\", emphasis: true },\n        { id: \"tail\", content: \" — it drives 40% of buyer questions.\" },\n      ]}\n    />\n  </div>\n);"
      },
      {
        "name": "ArtifactPanel",
        "code": "export const ArtifactPanel = () => {\n  const [open, setOpen] = useState(true);\n  const panelRef = useRef<ChatArtifactPanelHandle>(null);\n\n  return (\n    <div className=\"flex w-full max-w-xl flex-col gap-2\">\n      <ChatArtifactPanel\n        ref={panelRef}\n        open={open}\n        onOpenChange={setOpen}\n        label=\"Artifact\"\n        className=\"h-48\"\n        panel={\n          <div className=\"flex flex-col gap-2\">\n            <Text size=\"label-sm\">25 New Blogs</Text>\n            <Text size=\"caption\" tone=\"secondary\">\n              Drafts grouped by search intent.\n            </Text>\n            <div className=\"flex flex-col gap-2\">\n              <span className=\"h-2 w-11/12 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-3/4 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-4/5 rounded-full bg-border-default\" />\n            </div>\n          </div>\n        }\n      >\n        <div className=\"flex flex-col gap-2 p-3\">\n          <Text size=\"label-sm\">Battery life and health</Text>\n          <Text size=\"body-sm\" tone=\"secondary\">\n            Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from the\n            top cited videos.\n          </Text>\n        </div>\n      </ChatArtifactPanel>\n      <Button\n        variant=\"outlined\"\n        size=\"sm\"\n        className=\"self-start\"\n        onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}\n      >\n        {open ? \"Close panel\" : \"Open artifact\"}\n      </Button>\n    </div>\n  );\n};"
      },
      {
        "name": "StickToBottom",
        "code": "export const StickToBottom = () => (\n  <ChatMessageList\n    label=\"Conversation messages\"\n    stickToBottom\n    className=\"h-56 w-full max-w-md rounded-lg border border-border-default bg-surface-default\"\n  >\n    {[\n      \"I pulled the top 25 videos cited for this topic.\",\n      \"Three of them are from the same channel.\",\n      \"Draft 1: Do e-bike batteries lose range in cold weather?\",\n      \"Draft 2: How long should a charge really last?\",\n      \"Draft 3: Five habits that quietly drain your battery.\",\n      \"I grouped them by search intent.\",\n      \"Informational queries dominate the set.\",\n      \"Commercial queries are a smaller but warmer segment.\",\n    ].map((line, index) => (\n      <ChatMessage key={line} from={index % 3 === 0 ? \"user\" : \"assistant\"}>\n        {line}\n      </ChatMessage>\n    ))}\n  </ChatMessageList>\n);\n\nconst RAIL_DEMO_ITEMS: ChatMessageRailItem[] = [\n  {\n    id: \"research\",\n    user: \"Map the battery research\",\n    assistant: \"25 cited videos, grouped by intent.\",\n  },\n  { id: \"angle\", user: \"Which angle is strongest?\", assistant: \"Battery life in cold weather.\" },\n  {\n    id: \"drafts\",\n    user: \"Draft three post ideas\",\n    assistant: \"Cold weather, charge length, drain habits.\",\n  },\n  {\n    id: \"intent\",\n    user: \"Informational or commercial?\",\n    assistant: \"Mostly informational, with a warm commercial tail.\",\n  },\n];"
      },
      {
        "name": "MessageRail",
        "code": "export const MessageRail = () => {\n  const [activeIndex, setActiveIndex] = useState(0);\n\n  return (\n    <div className=\"relative h-64 w-full max-w-md rounded-lg border border-border-default bg-surface-default\">\n      <ChatMessageList label=\"Message rail demo\" className=\"h-full rounded-lg ps-20\">\n        {RAIL_DEMO_ITEMS.map((item) => (\n          <div key={item.id} className=\"flex flex-col gap-3\">\n            <ChatMessage from=\"user\">{item.user}</ChatMessage>\n            <ChatMessage from=\"assistant\">{item.assistant}</ChatMessage>\n          </div>\n        ))}\n      </ChatMessageList>\n      <ChatMessageRail\n        label=\"Message minimap\"\n        items={RAIL_DEMO_ITEMS}\n        activeIndex={activeIndex}\n        onJump={(item) => setActiveIndex(RAIL_DEMO_ITEMS.indexOf(item))}\n      />\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "ChatComposer",
    "slug": "chat-composer",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "Agent 对话的输入区：受控单行输入、可移除附件 Chip，以及随生成态切换的发送/停止按钮。",
    "meta": {
      "name": "ChatComposer",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "Agent 对话的输入区：受控单行输入、可移除附件 Chip，以及随生成态切换的发送/停止按钮。",
      "whenToUse": "在 agent 对话底部收集一条受控输入，附带可移除附件，并在生成中提供停止动作。",
      "whenNotToUse": [
        {
          "case": "多行长文本或富文本编辑",
          "useInstead": "Textarea 或应用自己的编辑器"
        },
        {
          "case": "只需要一个独立输入框，没有附件和发送状态",
          "useInstead": "Input"
        },
        {
          "case": "只需要一次性的允许或拒绝确认",
          "useInstead": "ChatApproval"
        }
      ],
      "variants": {},
      "states": {
        "idle": "等待输入；发送按钮以 submit 提交表单，空内容或纯空白不会触发 onSubmit。",
        "generating": "生成中：表单标记 aria-busy，发送按钮切换为停止；没有 onStop 时按钮禁用。",
        "attachments": "有附件时在输入上方渲染可移除 Chip；每个 Chip 的移除按钮单独可聚焦。",
        "reduced-motion": "发送与停止图标直接替换，去掉缩放与淡入。"
      },
      "limits": {
        "input": "受控单行 Input；空字符串或纯空白不会提交。",
        "send": "发送/停止是同一个 IconButton，label 随状态变为 submitLabel 或 stopLabel。",
        "attachments": "移除按钮的无障碍名称固定为 Remove <label>。",
        "form": "回车提交走原生 form submit；Enter 在输入框内可提交。"
      },
      "aliases": [
        "composer",
        "prompt input",
        "chat input",
        "message composer"
      ],
      "replaces": [
        "手写表单 + 发送图标按钮",
        "手写附件 chip 移除按钮"
      ],
      "example": "<ChatComposer label=\"Message\" value={value} onValueChange={setValue} onSubmit={send} />",
      "counterExample": "<ChatComposer value={value} onValueChange={setValue} onSubmit={send} />（label 必填）",
      "tokens": [
        "--surface-default",
        "--surface-raised",
        "--surface-muted",
        "--border-default",
        "--border-strong",
        "--content-primary",
        "--content-secondary",
        "--accent-base",
        "--accent-container",
        "--accent-container-foreground",
        "--focus-ring",
        "--rounded-full",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Visible-to-assistive-tech label for the input. Required."
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": ""
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "required": true,
        "description": ""
      },
      {
        "name": "onSubmit",
        "type": "() => void",
        "required": true,
        "description": ""
      },
      {
        "name": "onStop",
        "type": "(() => void)",
        "required": false,
        "description": ""
      },
      {
        "name": "state",
        "type": "undefined | \"idle\" | \"generating\"",
        "required": false,
        "defaultValue": "idle",
        "description": ""
      },
      {
        "name": "attachments",
        "type": "ChatAttachment[]",
        "required": false,
        "defaultValue": "[]",
        "description": ""
      },
      {
        "name": "onRemoveAttachment",
        "type": "((id: string) => void)",
        "required": false,
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "defaultValue": "Ask a question or make a change",
        "description": ""
      },
      {
        "name": "submitLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Send",
        "description": ""
      },
      {
        "name": "stopLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Stop generating",
        "description": ""
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Composer",
        "code": "export const Composer = () => {\n  const [value, setValue] = useState(\"\");\n  const [attachments, setAttachments] = useState([{ id: \"brief\", label: \"brief.pdf\" }]);\n\n  return (\n    <ChatComposer\n      className=\"max-w-md\"\n      label=\"Message\"\n      value={value}\n      onValueChange={setValue}\n      onSubmit={() => setValue(\"\")}\n      attachments={attachments}\n      onRemoveAttachment={(id) =>\n        setAttachments((current) => current.filter((item) => item.id !== id))\n      }\n    />\n  );\n};"
      },
      {
        "name": "ComposerGenerating",
        "code": "export const ComposerGenerating = () => {\n  const [value, setValue] = useState(\"Summarize the battery research\");\n  const [attachments, setAttachments] = useState([{ id: \"brief\", label: \"brief.pdf\" }]);\n  const [generating, setGenerating] = useState(true);\n\n  return (\n    <ChatComposer\n      className=\"max-w-md\"\n      label=\"Message\"\n      value={value}\n      onValueChange={setValue}\n      onSubmit={() => setGenerating(true)}\n      onStop={() => setGenerating(false)}\n      state={generating ? \"generating\" : \"idle\"}\n      attachments={attachments}\n      onRemoveAttachment={(id) =>\n        setAttachments((current) => current.filter((item) => item.id !== id))\n      }\n    />\n  );\n};"
      }
    ]
  },
  {
    "name": "ChatMessageRail",
    "slug": "chat-message-rail",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "AI 对话的消息迷你地图：每条用户消息一个刻度，悬停或键盘预览后跳转。",
    "meta": {
      "name": "ChatMessageRail",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "AI 对话的消息迷你地图：每条用户消息一个刻度，悬停或键盘预览后跳转。",
      "whenToUse": "长对话需要快速定位历史用户消息时，叠加在消息滚动区的起始侧。",
      "whenNotToUse": [
        {
          "case": "只有一两条消息",
          "useInstead": "直接显示消息，不需要定位控件"
        },
        {
          "case": "需要完整的消息目录或搜索",
          "useInstead": "在应用侧提供目录，并用 ChatMessageList 承载消息"
        },
        {
          "case": "触摸设备",
          "useInstead": "rail 在 pointer: coarse 下隐藏，使用消息内跳转或普通滚动"
        }
      ],
      "variants": {},
      "states": {
        "active": "activeIndex 对应视口内消息，刻度叠加深色 foreground。",
        "preview": "指针或键盘选择最近的刻度时，显示右侧预览卡；点击后清除。",
        "controlled": "传入 previewIndex 时预览完全受控，否则由组件内部管理。",
        "coarse-pointer": "pointer: coarse 时整个 rail 隐藏，避免触摸误触。",
        "reduced-motion": "刻度缩放和预览显隐过渡立即完成，预览不缩放、不位移。"
      },
      "limits": {
        "itemCount": "少于两条消息时返回 null。",
        "railWidth": "固定 72px；命中 strip 在 start-8、宽 40px；刻度 24×2px 从 strip 左缘开始。",
        "previewWidth": "320px；user 单行省略，assistant 最多 3 行、60px。",
        "focus": "整条 rail 是一个原生 button；预览卡不抢焦点、不进入 tab 顺序。",
        "motion": "只使用 motion.state-change；只动 scale / translate / opacity。"
      },
      "aliases": [
        "message minimap",
        "conversation minimap",
        "timeline rail"
      ],
      "replaces": [
        "手写滚动条标记",
        "手写消息目录"
      ],
      "example": "<ChatMessageRail label=\"Conversation messages\" items={items} activeIndex={activeIndex} onJump={(item, index) => jumpTo(index)} />",
      "counterExample": "<ChatMessageRail items={items} onJump={() => {}} />（label 必填，预览动作需要无障碍名称）",
      "tokens": [
        "--surface-default",
        "--border-strong",
        "--content-primary",
        "--content-secondary",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--rounded-full",
        "--rounded-xl",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "items",
        "type": "ChatMessageRailItem[]",
        "required": true,
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the rail group. The button name is derived per message."
      },
      {
        "name": "activeIndex",
        "type": "number",
        "required": false,
        "description": "Message currently in view. Used for the active tick and the first keyboard preview."
      },
      {
        "name": "previewIndex",
        "type": "number",
        "required": false,
        "description": "Controlled preview index. Omit to let the rail manage preview state itself."
      },
      {
        "name": "onPreviewIndexChange",
        "type": "((index: number | null) => void)",
        "required": false,
        "description": ""
      },
      {
        "name": "onJump",
        "type": "(item: ChatMessageRailItem, index: number) => void",
        "required": true,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ConversationRail",
        "code": "export const ConversationRail = () => {\n  const [activeIndex, setActiveIndex] = useState(0);\n  const [previewIndex, setPreviewIndex] = useState<number | null>(null);\n  const listRef = useRef<HTMLDivElement>(null);\n\n  const jumpToMessage = (index: number) => {\n    const root = listRef.current;\n    const region = root?.querySelector<HTMLElement>('[role=\"region\"]');\n    const target = root?.querySelector<HTMLElement>(`[data-rail-message=\"${index}\"]`);\n    if (!region || !target) return;\n\n    const top =\n      target.getBoundingClientRect().top -\n      region.getBoundingClientRect().top +\n      region.scrollTop -\n      8;\n    region.scrollTo({ top, behavior: \"auto\" });\n  };\n\n  return (\n    <div className=\"relative h-72 w-full max-w-md rounded-lg border border-border-default bg-surface-default\">\n      <ChatMessageList ref={listRef} label=\"Demo conversation\" className=\"h-full rounded-lg ps-20\">\n        {RAIL_ITEMS.map((item, index) => (\n          <div key={item.id} className=\"flex flex-col gap-3\">\n            <ChatMessage from=\"user\" data-rail-message={index}>\n              {item.user}\n            </ChatMessage>\n            {item.assistant ? <ChatMessage from=\"assistant\">{item.assistant}</ChatMessage> : null}\n          </div>\n        ))}\n      </ChatMessageList>\n      <ChatMessageRail\n        label=\"Conversation message minimap\"\n        items={RAIL_ITEMS}\n        activeIndex={activeIndex}\n        previewIndex={previewIndex}\n        onPreviewIndexChange={setPreviewIndex}\n        onJump={(item, index) => {\n          setActiveIndex(RAIL_ITEMS.indexOf(item));\n          jumpToMessage(index);\n        }}\n      />\n    </div>\n  );\n};"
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
    "name": "HoverCard",
    "slug": "hover-card",
    "category": "Overlays",
    "status": "stable",
    "since": "0.4.0",
    "description": "悬停、聚焦或点击触发器时出现的浮动卡片：可承载链接、按钮或选项组，支持键盘进入、Escape 与焦点离开关闭。",
    "meta": {
      "name": "HoverCard",
      "category": "Overlays",
      "status": "stable",
      "since": "0.4.0",
      "description": "悬停、聚焦或点击触发器时出现的浮动卡片：可承载链接、按钮或选项组，支持键盘进入、Escape 与焦点离开关闭。",
      "whenToUse": "需要在不离开当前上下文的情况下预览补充信息，并让用户直接操作卡片里的链接、按钮或选项。",
      "whenNotToUse": [
        {
          "case": "需要用户确认、补充信息或完成一个打断式任务",
          "useInstead": "Dialog"
        },
        {
          "case": "需要一组针对当前对象的命令动作",
          "useInstead": "Menu"
        },
        {
          "case": "内容应当一直留在页面里，不需要悬停或点击触发",
          "useInstead": "Card"
        },
        {
          "case": "在表单里从多个互斥值中选择一个",
          "useInstead": "Select"
        }
      ],
      "variants": {},
      "states": {
        "closed": "默认状态，弹层不挂载。",
        "hover-open": "指针在触发器上停留 delay 毫秒后打开；移入卡片或途经触发器与卡片之间时保持打开，移出后经 closeDelay 关闭。",
        "focus-open": "键盘聚焦触发器后延迟打开，不抢焦点；ArrowDown / ArrowUp 把焦点送入卡片首尾可聚焦控件（没有可聚焦控件时焦点留在触发器）。",
        "press-open": "点击或轻触触发器打开；已打开时再次激活不关闭，而是把焦点移到第一个可聚焦控件。",
        "reduced-motion": "弹层只过渡 opacity 与 scale；prefers-reduced-motion 下立即显示与消失。"
      },
      "parts": {
        "HoverCard": "根组件，管理 open / defaultOpen / onOpenChange 以及触发器与卡片之间的焦点交接。",
        "HoverCard.Trigger": "默认渲染 button 的触发器，支持 asChild、delay、closeDelay；暴露 aria-expanded 与打开时的 aria-controls。",
        "HoverCard.Content": "Portal + Positioner + Popup；接受 side、align、sideOffset、alignOffset、collisionPadding 与 className。"
      },
      "limits": {
        "interactive": "弹层可交互，不是 tooltip；不要给它加 role=tooltip。",
        "focus": "悬停或聚焦打开时不抢焦点；焦点只在卡片有可聚焦控件且用户按 ArrowDown / ArrowUp 或再次激活已打开的触发器时进入卡片。点击卡片内非聚焦区域时焦点落在卡片容器上；关闭时若焦点仍在卡片内会回到触发器。",
        "defaultDelay": "默认 delay 600ms、closeDelay 300ms；需要更快响应的控件可缩短。",
        "portal": "弹层 Portal 到 document.body，内容需要自己的可访问语义与名称。",
        "noClickToggle": "再次激活触发器不会关闭卡片；关闭由指针移出、点击外部、Escape 或焦点离开触发。"
      },
      "aliases": [
        "Preview Card",
        "悬浮卡片",
        "预览卡片"
      ],
      "replaces": [
        "手写 hover + focus 浮层",
        "点击循环切换器"
      ],
      "example": "<HoverCard><HoverCard.Trigger asChild><Button>查看定义</Button></HoverCard.Trigger><HoverCard.Content><Text size=\"body-sm\">悬停或聚焦触发器时显示。</Text></HoverCard.Content></HoverCard>",
      "counterExample": "<HoverCard><HoverCard.Trigger><a>查看定义</a></HoverCard.Trigger><HoverCard.Content role=\"tooltip\"><button>操作</button></HoverCard.Content></HoverCard>",
      "tokens": [
        "--surface-default",
        "--border-default",
        "--elevation-overlay-shadow",
        "--rounded-lg",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the preview card is initially open.\n\nTo render a controlled preview card, use the `open` prop instead."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Whether the preview card is currently open."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean, eventDetails: PreviewCardRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the preview card is opened or closed."
      },
      {
        "name": "onOpenChangeComplete",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Event handler called after any animations complete when the preview card is opened or closed."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<PreviewCardRootActions>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: When specified, the preview card will not be unmounted when closed.\nInstead, the `unmount` function must be called to unmount the preview card manually.\nUseful when the preview card's animation is controlled by an external library."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <div className=\"flex items-center gap-3\">\n    <HoverCard>\n      <HoverCard.Trigger asChild>\n        <Button variant=\"outlined\">查看定义</Button>\n      </HoverCard.Trigger>\n      <HoverCard.Content className=\"w-72 p-3\">\n        <p className=\"text-label-sm text-content-primary\">HoverCard</p>\n        <p className=\"mt-1 text-body-sm text-content-secondary\">\n          悬停或聚焦触发器时显示补充信息；指针可以移入卡片继续阅读或操作其中的链接与按钮。\n        </p>\n      </HoverCard.Content>\n    </HoverCard>\n    <span className=\"text-body-sm text-content-secondary\">悬停或聚焦查看定义</span>\n  </div>\n);"
      },
      {
        "name": "Interactive",
        "code": "export const Interactive = () => {\n  const [follows, setFollows] = useState(0);\n  return (\n    <div className=\"flex items-center gap-3\">\n      <HoverCard>\n        <HoverCard.Trigger asChild>\n          <Button variant=\"tonal\">查看贡献者</Button>\n        </HoverCard.Trigger>\n        <HoverCard.Content side=\"bottom\" align=\"start\" sideOffset={8} className=\"w-72 p-3\">\n          <p className=\"text-label-sm text-content-primary\">wrenfield</p>\n          <p className=\"mt-1 text-body-sm text-content-secondary\">\n            维护 bdesign 的 token 管线和文档站，最近提交了 12 个组件。\n          </p>\n          <Button\n            variant=\"text\"\n            size=\"sm\"\n            className=\"mt-2\"\n            onClick={() => setFollows((count) => count + 1)}\n          >\n            关注（{follows}）\n          </Button>\n        </HoverCard.Content>\n      </HoverCard>\n      <span className=\"text-body-sm text-content-secondary\">已关注 {follows} 次</span>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Progress",
    "slug": "progress",
    "category": "Feedback",
    "status": "stable",
    "since": "0.3.0",
    "description": "可测量的确定进度环或进度条；value 与 label 必填。",
    "meta": {
      "name": "Progress",
      "category": "Feedback",
      "status": "stable",
      "since": "0.3.0",
      "description": "可测量的确定进度环或进度条；value 与 label 必填。",
      "whenToUse": "任务有真实的完成比例，并且这个比例会更新，例如索引来源或上传文件。",
      "whenNotToUse": [
        {
          "case": "完成度不可测量",
          "useInstead": "ChatStatus（状态词 + spin / typing dots）"
        },
        {
          "case": "只是占位布局",
          "useInstead": "Skeleton"
        },
        {
          "case": "需要步骤而不是百分比",
          "useInstead": "ChatToolTimeline"
        }
      ],
      "variants": {
        "bar": "水平进度条，适合表格行或页面宽度。",
        "ring": "紧凑的进度环，中间显示百分比，适合卡片角落。"
      },
      "limits": {
        "determinateOnly": true,
        "label": "required",
        "value": "0 到 max；超出会被夹紧。",
        "valueText": "使用 tabular-nums，避免数字宽度跳动。"
      },
      "aliases": [
        "progress bar",
        "progress ring",
        "determinate loader"
      ],
      "replaces": [
        "手写 <div style={{ width: percent }}> 进度条"
      ],
      "example": "<Progress value={64} label=\"Indexing 25 sources\" variant=\"ring\" />",
      "counterExample": "<Progress value={null} label=\"Loading\" />（不确定进度用 ChatStatus）",
      "tokens": [
        "--surface-muted",
        "--border-default",
        "--accent-base",
        "--content-primary",
        "--content-secondary",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--rounded-full"
      ],
      "defaults": {
        "variant": "bar"
      }
    },
    "props": [
      {
        "name": "value",
        "type": "number",
        "required": true,
        "description": "Current value. Always determinate; indeterminate progress is a status word."
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "defaultValue": "100",
        "description": "Maximum value. Defaults to 100."
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Visible and accessible label. Required."
      },
      {
        "name": "variant",
        "type": "undefined | \"bar\" | \"ring\"",
        "required": false,
        "defaultValue": "bar",
        "description": "Bar for linear work, ring for a compact single value."
      }
    ],
    "demos": [
      {
        "name": "Bar",
        "code": "export const Bar = () => <Progress value={64} label=\"Indexing 25 sources\" className=\"max-w-sm\" />;"
      },
      {
        "name": "Ring",
        "code": "export const Ring = () => (\n  <Progress value={64} label=\"Indexing 25 sources\" variant=\"ring\" className=\"max-w-xs\" />\n);"
      },
      {
        "name": "Complete",
        "code": "export const Complete = () => (\n  <div className=\"flex w-full max-w-sm flex-col gap-4\">\n    <Progress value={100} label=\"Uploading brief.pdf\" />\n    <Progress value={100} label=\"Uploading brief.pdf\" variant=\"ring\" />\n  </div>\n);"
      },
      {
        "name": "Clamped",
        "code": "export const Clamped = () => (\n  <Progress value={140} max={100} label=\"Clamped to the maximum\" className=\"max-w-sm\" />\n);"
      }
    ]
  },
  {
    "name": "Skeleton",
    "slug": "skeleton",
    "category": "Feedback",
    "status": "stable",
    "since": "0.3.0",
    "description": "结构已知时的占位块；扫光来自 skeleton motion token。",
    "meta": {
      "name": "Skeleton",
      "category": "Feedback",
      "status": "stable",
      "since": "0.3.0",
      "description": "结构已知时的占位块；扫光来自 skeleton motion token。",
      "whenToUse": "列表、卡片或固定布局正在加载，形状已经可以预测时。",
      "whenNotToUse": [
        {
          "case": "AI 回答的长度和结构都未知",
          "useInstead": "ChatStatus（状态词 + typing dots / shimmer）"
        },
        {
          "case": "需要展示可测量的完成度",
          "useInstead": "Progress"
        },
        {
          "case": "空状态而不是加载状态",
          "useInstead": "Text + 一个创建动作的 Button"
        }
      ],
      "variants": {
        "text": "一行文字占位，高 8px、全圆角。",
        "block": "块级内容占位，高 64px。",
        "circle": "头像或图标占位，40×40px。"
      },
      "limits": {
        "ariaHidden": "始终装饰性；加载状态必须另有文字或 live region。",
        "reducedMotion": "停止扫光，显示静态 surface.muted 块。",
        "radius": "只能使用 rounded-* token；不要手写 px 圆角。"
      },
      "aliases": [
        "placeholder",
        "内容占位"
      ],
      "replaces": [
        "手写灰色 div + gradient 扫光"
      ],
      "example": "<Skeleton variant=\"text\" className=\"w-48\" />",
      "counterExample": "<div style={{ width: 192, height: 8, background: \"#e1e3e3\" }} />",
      "tokens": [
        "--surface-raised",
        "--surface-muted",
        "--motion-skeleton-duration",
        "--motion-skeleton-timing-function",
        "--rounded-full",
        "--rounded-md"
      ]
    },
    "props": [
      {
        "name": "variant",
        "type": "undefined | \"text\" | \"block\" | \"circle\"",
        "required": false,
        "defaultValue": "text",
        "description": "Shape role. `text` is a line, `block` a surface, `circle` an avatar."
      }
    ],
    "demos": [
      {
        "name": "TextLines",
        "code": "export const TextLines = () => (\n  <SkeletonPlayback>\n    <div className=\"flex flex-col gap-2\">\n      <Skeleton variant=\"text\" className=\"w-full\" />\n      <Skeleton variant=\"text\" className=\"w-10/12\" />\n      <Skeleton variant=\"text\" className=\"w-3/4\" />\n      <Skeleton variant=\"text\" className=\"w-2/5\" />\n    </div>\n  </SkeletonPlayback>\n);"
      },
      {
        "name": "Block",
        "code": "export const Block = () => (\n  <SkeletonPlayback>\n    <Skeleton variant=\"block\" className=\"h-24 w-full\" />\n  </SkeletonPlayback>\n);"
      },
      {
        "name": "Circle",
        "code": "export const Circle = () => (\n  <SkeletonPlayback>\n    <div className=\"flex items-center gap-3\">\n      <Skeleton variant=\"circle\" />\n      <div className=\"flex flex-1 flex-col gap-2\">\n        <Skeleton variant=\"text\" className=\"w-1/3\" />\n        <Skeleton variant=\"text\" className=\"w-2/3\" />\n      </div>\n    </div>\n  </SkeletonPlayback>\n);"
      },
      {
        "name": "Composition",
        "code": "export const Composition = () => (\n  <SkeletonPlayback>\n    <div className=\"flex w-full flex-col gap-3 rounded-lg border border-border-default bg-surface-default p-4\">\n      <div className=\"flex items-center gap-3\">\n        <Skeleton variant=\"circle\" className=\"size-10\" />\n        <div className=\"flex flex-1 flex-col gap-2\">\n          <Skeleton variant=\"text\" className=\"w-2/5\" />\n          <Skeleton variant=\"text\" className=\"w-1/4\" />\n        </div>\n      </div>\n      <Skeleton variant=\"block\" className=\"h-16\" />\n      <Skeleton variant=\"text\" className=\"w-full\" />\n      <Skeleton variant=\"text\" className=\"w-3/4\" />\n    </div>\n  </SkeletonPlayback>\n);"
      }
    ]
  },
  {
    "name": "Toast",
    "slug": "toast",
    "category": "Feedback",
    "status": "stable",
    "since": "0.1.0",
    "description": "非阻塞的短暂通知；最多同时显示 limit 条（默认 3），超出时关闭最早的一条；live region、暂停与滑动关闭由底座负责。",
    "meta": {
      "name": "Toast",
      "category": "Feedback",
      "status": "stable",
      "since": "0.1.0",
      "description": "非阻塞的短暂通知；最多同时显示 limit 条（默认 3），超出时关闭最早的一条；live region、暂停与滑动关闭由底座负责。",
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
        "description": "Maximum number of toasts shown at once. Adding another closes the oldest toast; replaced\ntoasts still run their `onClose` and `onRemove` callbacks, and a changed value applies on the\nnext toast added or closed."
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
    "name": "Conversation",
    "components": [
      "ask-user-question",
      "chat",
      "chat-composer",
      "chat-message-rail"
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
      "dialog",
      "hover-card"
    ]
  },
  {
    "name": "Feedback",
    "components": [
      "progress",
      "skeleton",
      "toast"
    ]
  }
];

export function getEntry(slug: string): RegistryEntry | undefined {
  return registry.find((entry) => entry.slug === slug);
}
