// GENERATED FILE - run `pnpm --filter bdesign-docs registry` after changing component metadata.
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
        "display": "64/68，落地页主标题。",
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
        "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={2} size=\"display\">\n      64/68\n    </Heading>\n    <Heading level={2} size=\"xl\">\n      32/40\n    </Heading>\n    <Heading level={2} size=\"lg\">\n      24/32\n    </Heading>\n    <Heading level={2} size=\"md\">\n      18/28\n    </Heading>\n    <Heading level={2} size=\"sm\">\n      16/24\n    </Heading>\n  </div>\n);"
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
        "body-sm": "密集辅助文字，12/16；用于元数据、提示与次级短段落。",
        "label-md": "表单标签，14/20 中等字重。",
        "label-sm": "小号标签，12/16 半粗。",
        "caption": "密集元数据，11/1.333；用于表格单位、时间戳等，不用于正文或动作标签。"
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
      },
      {
        "name": "ref",
        "type": "Ref<HTMLElement>",
        "required": false,
        "description": ""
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
          "useInstead": "路由的 <Link>，或用 <Button render={<Link href=\"/settings\" />}> 渲染链接"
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
        "name": "render",
        "type": "ReactElement<unknown, string | JSXElementConstructor<any>> | ComponentRenderFn<HTMLProps, ButtonState>",
        "required": false,
        "description": "Render another element or function instead of the default `button`. Function targets\nkeep the form-safe `type=\"button\"` default; use an element target for links."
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
        "code": "export const AsLink = () => (\n  <Button render={<a href=\"/settings\" />} variant=\"text\">\n    打开配置\n  </Button>\n);"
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
        "name": "render",
        "type": "ReactElement<unknown, string | JSXElementConstructor<any>> | ComponentRenderFn<HTMLProps, IconButtonState>",
        "required": false,
        "description": "Render another element or function instead of the default `button`. Function targets\nkeep the form-safe `type=\"button\"` default; use an element target for links."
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
        "code": "export const Basic = () => (\n  <Field\n    className=\"w-full max-w-sm\"\n    label=\"项目名称\"\n    description={\"用于看板展示，最多 24\\u00a0个字。\"}\n  >\n    <Input placeholder=\"例如：移动端改版\" />\n  </Field>\n);"
      },
      {
        "name": "Required",
        "code": "export const Required = () => (\n  <Field className=\"w-full max-w-sm\" label=\"负责人\" required>\n    <Input placeholder=\"输入姓名\" />\n  </Field>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"邮箱\" error=\"请输入有效的邮箱地址\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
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
        "code": "export const Basic = () => (\n  <Field className=\"w-full max-w-sm\" label=\"项目名称\">\n    <Input placeholder=\"例如：移动端改版\" />\n  </Field>\n);"
      },
      {
        "name": "Sizes",
        "code": "export const Sizes = () => (\n  <div className=\"flex w-full max-w-sm flex-col gap-3\">\n    <Input size=\"sm\" aria-label=\"小号\" placeholder=\"小号\" />\n    <Input size=\"md\" aria-label=\"默认\" placeholder=\"默认\" />\n  </div>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"邮箱\" error=\"请输入有效的邮箱地址\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
      },
      {
        "name": "Disabled",
        "code": "export const Disabled = () => (\n  <Field className=\"w-full max-w-sm\" label=\"只读字段\">\n    <Input disabled defaultValue=\"不可编辑\" />\n  </Field>\n);"
      }
    ]
  },
  {
    "name": "SegmentedControl",
    "slug": "segmented-control",
    "category": "Forms",
    "status": "stable",
    "since": "0.9.0",
    "description": "中性分段单选控件：把 2–5 个互斥选项放在一条圆角轨道里，选中项使用 surface.default 滑块与 elevation-sm，适合设置面板和紧凑控件行。",
    "meta": {
      "name": "SegmentedControl",
      "category": "Forms",
      "status": "stable",
      "since": "0.9.0",
      "description": "中性分段单选控件：把 2–5 个互斥选项放在一条圆角轨道里，选中项使用 surface.default 滑块与 elevation-sm，适合设置面板和紧凑控件行。",
      "whenToUse": "在设置面板、弹出层或紧凑表单中选择 2–5 个互斥且需要一眼扫完的短选项时。",
      "whenNotToUse": [
        {
          "case": "在同一对象下切换不同的视图内容",
          "useInstead": "Tabs"
        },
        {
          "case": "可多选、可移除或作为筛选条件",
          "useInstead": "Chip"
        },
        {
          "case": "选项超过 5 个或标签较长",
          "useInstead": "Select"
        },
        {
          "case": "只需要触发一次性动作",
          "useInstead": "Button"
        }
      ],
      "variants": {},
      "states": {
        "selected": "选中项使用 bg-surface-default、text-content-primary 与 shadow-sm，靠中性层级而不是品牌色表达状态。",
        "unselected": "未选中项透明底、text-content-secondary，hover 提升到 content.primary。",
        "disabled": "整个控件或单个选项禁用时降低透明度并禁止点击。",
        "focus": "原生 radio 通过 Tab 进入组，方向键切换选项；键盘焦点用 focus ring 标出当前项。",
        "reduced-motion": "颜色变化直接生效，不做过渡。"
      },
      "limits": {
        "label": "label 必填，渲染为 fieldset 内的视觉隐藏 legend，作为整组的无障碍名称。",
        "options": "建议 2–5 个短标签；value 在组内必须唯一。",
        "controlled": "value / onValueChange 受控，组件不保存内部状态。",
        "keyboard": "原生 radio 语义：Tab 进入组，方向键在选项间移动并选择；Space 选择当前项。",
        "touchTargetPx": 40
      },
      "aliases": [
        "分段控件",
        "Segmented control",
        "segmented",
        "radio group"
      ],
      "replaces": [
        "手写 aria-pressed 按钮组",
        "手写 fieldset + radio 样式"
      ],
      "example": "<SegmentedControl label=\"外观\" options={[{ value: \"system\", label: \"System\" }, { value: \"light\", label: \"Light\" }, { value: \"dark\", label: \"Dark\" }]} value={theme} onValueChange={setTheme} />",
      "tokens": [
        "--surface-muted",
        "--surface-default",
        "--content-primary",
        "--content-secondary",
        "--focus-ring",
        "--rounded-full",
        "--text-label-md",
        "--elevation-sm-shadow",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ],
      "counterExample": "<SegmentedControl label=\"视图\" … />（切换不同视图内容用 Tabs）"
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the group; rendered as a visually hidden legend. Required."
      },
      {
        "name": "options",
        "type": "readonly SegmentedControlOption[]",
        "required": true,
        "description": "Two to five mutually exclusive options."
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Selected option value; controlled."
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "required": true,
        "description": "Called with the selected option value."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disables the whole group."
      }
    ],
    "demos": [
      {
        "name": "Appearance",
        "code": "export const Appearance = () => {\n  const [theme, setTheme] = useState(\"system\");\n  const current = OPTIONS.find((option) => option.value === theme)?.label ?? theme;\n\n  return (\n    <div className=\"flex flex-col items-start gap-3\">\n      <SegmentedControl label=\"外观\" options={OPTIONS} value={theme} onValueChange={setTheme} />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        当前：{current}\n      </p>\n    </div>\n  );\n};"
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
        "SelectTrigger": "触发按钮；placeholder 在未选时显示。",
        "SelectContent": "Portal + Positioner + Popup。",
        "SelectItem": "一个选项；需要 SelectItemText 提供文本。",
        "SelectItemText": "选项的可见文本；为选项提供可访问文本。",
        "SelectItemIndicator": "选中标记。",
        "SelectGroup": "选项分组。",
        "SelectGroupLabel": "分组标题。"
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
      "example": "<Select defaultValue=\"todo\"><SelectTrigger aria-label=\"状态\" /><SelectContent><SelectItem value=\"todo\"><SelectItemText>待办</SelectItemText></SelectItem></SelectContent></Select>",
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
        "name": "form",
        "type": "string",
        "required": false,
        "description": "Identifies the form that owns the hidden input.\nUseful when the select is rendered outside the form."
      },
      {
        "name": "autoComplete",
        "type": "string",
        "required": false,
        "description": "Provides a hint to the browser for autofill.\n@see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete"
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
        "name": "onItemHighlighted",
        "type": "((itemValue: unknown, eventDetails: SelectRootHighlightEventDetails) => void)",
        "required": false,
        "description": "Callback fired when an item is highlighted or unhighlighted.\nReceives the highlighted item value (or `undefined` if no item is highlighted) and event details with a `reason` property describing why the highlight changed.\nThe `reason` can be:\n- `'keyboard'`: the highlight changed due to keyboard navigation or typeahead.\n- `'pointer'`: the highlight changed due to pointer hovering. The event may be a `MouseEvent`\n  rather than a `PointerEvent`.\n- `'none'`: the highlight changed for another reason, such as filtering, the item list\n  changing, or the popup opening or closing."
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
        "type": "((open: boolean, eventDetails: SelectRootOpenChangeEventDetails) => void)",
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
        "description": "Determines if the select enters a modal state when open.\n- `true`: user interaction is limited to the select: document page scroll is locked and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed.\n\nOn touch devices, a `true` modal blocks outside taps but leaves the page scrollable unless the popup spans nearly the full viewport width, matching native iOS behavior."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<SelectRootActions | null>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: Ends the closing phase of the select after an externally controlled closing animation finishes.\nCall `preventUnmountOnClose()` in `onOpenChange` first, otherwise the select completes closing on its own.\nWhether it leaves the DOM is decided by `keepMounted` on the portal.\n- `close`: Closes the select imperatively when called."
      },
      {
        "name": "items",
        "type": "Record<string, ReactNode> | readonly { label: ReactNode; value: any; }[] | readonly Group<any>[]",
        "required": false,
        "description": "Data structure of the items rendered in the select popup.\nWhen specified, `<Select.Value>` renders the label of the selected item instead of the raw value.\n@example ```tsx\nconst items = {\n  sans: 'Sans-serif',\n  serif: 'Serif',\n  mono: 'Monospace',\n  cursive: 'Cursive',\n};\n<Select.Root items={items} />\n```"
      },
      {
        "name": "itemToStringLabel",
        "type": "((itemValue: unknown) => string)",
        "required": false,
        "description": "When the item values are objects (`<Select.Item value={object}>`), this function converts the object value to a string representation for display in the trigger.\nIf the shape of the object is `{ value, label }`, the label will be used automatically without needing to specify this prop."
      },
      {
        "name": "itemToStringValue",
        "type": "((itemValue: unknown) => string)",
        "required": false,
        "description": "When the item values are objects (`<Select.Item value={object}>`), this function converts the object value to a string representation for form submission.\nIf the shape of the object is `{ value, label }`, the value will be used automatically without needing to specify this prop."
      },
      {
        "name": "isItemEqualToValue",
        "type": "((itemValue: unknown, value: unknown) => boolean)",
        "required": false,
        "description": "Custom comparison logic used to determine if a select item value matches the current selected value. Useful when item values are objects without matching referentially.\nDefaults to `Object.is` comparison."
      },
      {
        "name": "defaultValue",
        "type": "unknown",
        "required": false,
        "description": "The uncontrolled value of the select when it's initially rendered.\n\nTo render a controlled select, use the `value` prop instead."
      },
      {
        "name": "value",
        "type": "unknown",
        "required": false,
        "description": "The value of the select. Use when controlled."
      },
      {
        "name": "onValueChange",
        "type": "((value: unknown, eventDetails: SelectRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the value of the select changes."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <div className=\"w-64\">\n    <Select defaultValue=\"todo\">\n      <SelectTrigger aria-label=\"状态\" />\n      <SelectContent>\n        <SelectItem value=\"todo\">\n          <SelectItemText>待办</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n        <SelectItem value=\"doing\">\n          <SelectItemText>进行中</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n        <SelectItem value=\"done\">\n          <SelectItemText>已完成</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n      </SelectContent>\n    </Select>\n  </div>\n);"
      },
      {
        "name": "InField",
        "code": "export const InField = () => {\n  const [value, setValue] = useState<string | null>(null);\n  return (\n    <div className=\"w-64\">\n      <Field label=\"优先级\" description=\"决定任务在列表中的顺序。\">\n        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>\n          <SelectTrigger placeholder=\"选择优先级\" />\n          <SelectContent>\n            <SelectItem value=\"high\">\n              <SelectItemText>高</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n            <SelectItem value=\"medium\">\n              <SelectItemText>中</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n            <SelectItem value=\"low\">\n              <SelectItemText>低</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n          </SelectContent>\n        </Select>\n      </Field>\n      <p className=\"mt-2 text-body-sm text-content-secondary\">当前值：{value ?? \"未选择\"}</p>\n    </div>\n  );\n};"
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
        "code": "export const Basic = () => (\n  <Field className=\"w-full max-w-sm\" label=\"备注\" description={\"最多 500\\u00a0字。\"}>\n    <Textarea rows={4} placeholder=\"补充说明…\" />\n  </Field>\n);"
      },
      {
        "name": "Invalid",
        "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"备注\" error=\"内容超出长度限制\">\n    <Textarea rows={3} defaultValue=\"这是一段超出限制的说明。\" />\n  </Field>\n);"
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
        "code": "export const Basic = () => (\n  <Card className=\"w-full max-w-sm\">\n    <CardHeader>\n      <CardTitle>移动端改版</CardTitle>\n      <CardDescription>最近更新 3&nbsp;分钟前</CardDescription>\n    </CardHeader>\n    <CardContent>三个进行中的任务，预计本周五完成。</CardContent>\n  </Card>\n);"
      },
      {
        "name": "WithFooter",
        "code": "export const WithFooter = () => (\n  <Card className=\"w-full max-w-sm\">\n    <CardHeader>\n      <CardTitle>项目设置</CardTitle>\n      <CardDescription>修改后立即生效。</CardDescription>\n    </CardHeader>\n    <CardContent>成员、通知与权限。</CardContent>\n    <CardFooter>\n      <Button variant=\"tonal\" size=\"sm\">\n        查看\n      </Button>\n      <Button variant=\"text\" size=\"sm\">\n        取消\n      </Button>\n    </CardFooter>\n  </Card>\n);"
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
    "name": "ArtifactPanel",
    "slug": "artifact-panel",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "产物侧栏：push 模式挤压对话主列、保留上下文，面板用 translate 从右侧滑入；支持时用元素级 View Transition 重排。",
    "meta": {
      "name": "ArtifactPanel",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "产物侧栏：push 模式挤压对话主列、保留上下文，面板用 translate 从右侧滑入；支持时用元素级 View Transition 重排。",
      "whenToUse": "对话旁边的文档、代码或图片等产物需要打开查看，同时希望保留对话上下文时。",
      "whenNotToUse": [
        {
          "case": "需要阻断当前任务的模态确认",
          "useInstead": "Dialog"
        },
        {
          "case": "只是展示一行可展开的工具证据",
          "useInstead": "ToolCall"
        },
        {
          "case": "内容需要独立路由页面",
          "useInstead": "应用路由或链接"
        }
      ],
      "variants": {
        "push": "挤压主列到一半宽度，对话文字重新换行。",
        "overlay": "覆盖在主列之上，用 overlay 阴影分层。"
      },
      "states": {
        "open": "面板 translate-x-0 可见，关闭时 translate-x-full 并保持 inert 与 aria-hidden。",
        "reflow": "支持的浏览器用元素级 startViewTransition 完成 push 重排；不支持或 reduced motion 时即时切换。",
        "reduced-motion": "不启动 View Transition，面板 translate 过渡移除，焦点仍按请求移动。"
      },
      "limits": {
        "width": "面板固定占容器一半宽度；容器本身负责圆角、边框与 overflow-hidden。",
        "focus": "requestOpen(next, { focus: true }) 在切换后把焦点送到面板或主列。",
        "closedContent": "关闭时面板同时 inert 与 aria-hidden，内部焦点与指针都不可达。"
      },
      "aliases": [
        "push-drawer",
        "artifact panel",
        "slide-over",
        "push drawer"
      ],
      "replaces": [
        "自建 overlay drawer 与手写 FLIP 宽度动画"
      ],
      "example": "<ArtifactPanel open={open} onOpenChange={setOpen} label=\"Artifact\" panel={<Artifact />}>…</ArtifactPanel>",
      "counterExample": "对 width 做 CSS transition 来模拟 push（布局属性动画会抖动；用 View Transition 或即时切换）",
      "tokens": [
        "--surface-default",
        "--surface-raised",
        "--border-default",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--motion-panel-duration",
        "--motion-panel-timing-function"
      ]
    },
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": true,
        "description": "Whether the artifact panel is open."
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": true,
        "description": "Called with the requested open state."
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the artifact region. Required."
      },
      {
        "name": "panel",
        "type": "ReactNode",
        "required": true,
        "description": "Content rendered inside the artifact panel."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": true,
        "description": "Main conversation column shown beside or under the panel."
      },
      {
        "name": "mode",
        "type": "undefined | \"push\" | \"overlay\"",
        "required": false,
        "defaultValue": "push",
        "description": "Layout mode; push narrows the main column and overlay covers it. Defaults to \"push\"."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the panel container."
      },
      {
        "name": "ref",
        "type": "Ref<ArtifactPanelHandle>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ArtifactPanel",
        "code": "export const ArtifactPanel = () => {\n  const [open, setOpen] = useState(true);\n  const panelRef = useRef<ArtifactPanelHandle>(null);\n\n  return (\n    <div className=\"flex w-full max-w-xl flex-col gap-2\">\n      <ArtifactPanelRoot\n        ref={panelRef}\n        open={open}\n        onOpenChange={setOpen}\n        label=\"Artifact\"\n        className=\"h-48\"\n        panel={\n          <div className=\"flex flex-col gap-2\">\n            <Text size=\"label-sm\">25 New Blogs</Text>\n            <Text size=\"caption\" tone=\"secondary\">\n              Drafts grouped by search intent.\n            </Text>\n            <div className=\"flex flex-col gap-2\">\n              <span className=\"h-2 w-11/12 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-3/4 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-4/5 rounded-full bg-border-default\" />\n            </div>\n          </div>\n        }\n      >\n        <div className=\"flex flex-col gap-2 p-3\">\n          <Text size=\"label-sm\">Battery life and health</Text>\n          <Text size=\"body-sm\" tone=\"secondary\">\n            Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from the\n            top cited videos.\n          </Text>\n        </div>\n      </ArtifactPanelRoot>\n      <Button\n        variant=\"outlined\"\n        size=\"sm\"\n        className=\"self-start\"\n        onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}\n      >\n        {open ? \"Close panel\" : \"Open artifact\"}\n      </Button>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Bubble",
    "slug": "bubble",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "显式的消息表面：raised 填充承载用户发言，outlined 表面带默认边框；宽度封顶但不再自动包住整条消息行。",
    "meta": {
      "name": "Bubble",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "显式的消息表面：raised 填充承载用户发言，outlined 表面带默认边框；宽度封顶但不再自动包住整条消息行。",
      "whenToUse": "在 Message 行内为短消息提供独立的表面，典型是用户发言；需要单一明确表面对比于裸文本时使用。",
      "whenNotToUse": [
        {
          "case": "需要助手回答的 markdown 阅读面",
          "useInstead": "Markdown"
        },
        {
          "case": "整条消息行的对齐、状态与操作",
          "useInstead": "Message"
        },
        {
          "case": "系统提示或居中说明",
          "useInstead": "Text"
        }
      ],
      "variants": {
        "raised": "用户发言的默认表面：surface-raised 填充，无边框。",
        "outlined": "需要可见边界的表面：surface-default 加 border-default。"
      },
      "states": {
        "streaming": "流式标记由外层 Message 的 state 提供；Bubble 只负责表面。",
        "reduced-motion": "Bubble 自身没有动画；状态与重试由 Message 承载。"
      },
      "limits": {
        "width": "短消息表面，max-w-80、rounded-lg 与 px-3 py-2；长回答不要放进 Bubble。",
        "surface": "只选择语义 variant，不接受颜色、内边距或圆角等样式覆盖。",
        "composition": "外层由 Message 提供角色、对齐、操作栏与错误重试。"
      },
      "aliases": [
        "message bubble",
        "chat bubble",
        "消息气泡"
      ],
      "replaces": [
        "手写 max-w-80 rounded-lg bg-surface-raised 的消息气泡"
      ],
      "example": "<Message from=\"user\"><Bubble>Why is the checkout deploy so slow?</Bubble></Message>",
      "counterExample": "<Message from=\"assistant\"><Bubble>Long markdown answer…</Bubble></Message>（助手回答直接渲染 Markdown，不套 Bubble）",
      "tokens": [
        "--surface-raised",
        "--surface-default",
        "--border-default",
        "--content-primary",
        "--rounded-lg",
        "--text-body-md"
      ],
      "defaults": {
        "variant": "raised"
      }
    },
    "props": [
      {
        "name": "variant",
        "type": "\"raised\" | \"outlined\"",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "Surfaces",
        "code": "export const Surfaces = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\">\n      <Bubble>Why is the checkout deploy so slow?</Bubble>\n    </Message>\n    <Message from=\"assistant\">\n      <p className=\"text-body-md text-content-primary\">\n        The slowdown started with the 14:05 deploy, which rebuilt the checkout cache.\n      </p>\n    </Message>\n    <Message from=\"system\">Conversation started · 10:42</Message>\n  </div>\n);"
      },
      {
        "name": "Variants",
        "code": "export const Variants = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\" label=\"User message\">\n      <Bubble>Publish the three drafts we approved yesterday.</Bubble>\n    </Message>\n    <Message from=\"user\" label=\"User message with outlined surface\">\n      <Bubble variant=\"outlined\">Keep this draft private for now.</Bubble>\n    </Message>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Chat",
    "slug": "chat",
    "category": "Conversation",
    "status": "stable",
    "since": "0.3.0",
    "description": "Agent 对话的布局根：把消息列表、输入区与产物面板排成一列，也可通过 composer 插槽把输入区覆盖在对话底部的同一表面上。",
    "meta": {
      "name": "Chat",
      "category": "Conversation",
      "status": "stable",
      "since": "0.3.0",
      "description": "Agent 对话的布局根：把消息列表、输入区与产物面板排成一列，也可通过 composer 插槽把输入区覆盖在对话底部的同一表面上。",
      "whenToUse": "组装 agent 对话界面时作为外层容器，内部放 MessageScroller、PromptInput 等独立组件；需要 composer 浮在 transcript 上方时使用 composer 与 composerPlacement=\"overlay\"。",
      "whenNotToUse": [
        {
          "case": "只需要一条消息气泡或一个滚动区",
          "useInstead": "Message 或 MessageScroller"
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
      "variants": {},
      "states": {
        "stacked": "默认：children 与 composer 都在正常流中，按顺序排列并沿用 gap-3；不给 composerPlacement 时保持原有用法。",
        "overlay": "覆盖：根元素为 relative；composer 通道在测到非零高度前留在正常流中（服务端与首帧不会盖住内容），测量后位于底部 inset-x-0 bottom-0 z-20 的绝对定位通道；通道本身 pointer-events-none，只有 composer 自身的交互表面（例如 PromptInput 的 shell）接收指针事件，通道上的透明区域不会拦截对话里的图标或文字。"
      },
      "limits": {
        "layout": "默认 stacked 仅提供 flex min-h-0 flex-col gap-3 的布局语义；overlay 在测量前按 stacked 排版，测量后把 composer 移出正常流；消息、滚动、输入与产物行为由各自组件负责。",
        "inset": "overlay 模式在 layout effect 中测量 composer 通道高度并写入根元素的 --chat-composer-inset（px）；缺少 ResizeObserver 时只立即测量一次；服务端、首帧与未测量时变量为 0px 且 composer 留在正常流中；卸载时断开 observer。",
        "accessibility": "overlay 的 composer 仍位于 children 之后的 DOM 中，键盘焦点顺序从对话区域到 composer；不额外创建 landmark。",
        "type": "继承 font-sans、text-body-md 与 text-content-primary；不渲染额外容器。"
      },
      "aliases": [
        "conversation layout",
        "agent chat layout",
        "overlay composer"
      ],
      "replaces": [
        "手写 flex flex-col 对话容器"
      ],
      "example": "<Chat className=\"h-96\" composer={<PromptInput label=\"Message\" value={value} onValueChange={setValue} onSubmit={send} />} composerPlacement=\"overlay\"><MessageScroller label=\"Conversation\" stickToBottom>…</MessageScroller></Chat>",
      "counterExample": "<div className=\"flex flex-col gap-2\"><PromptInput … /></div>（漏掉 min-h-0，滚动区无法收缩）",
      "tokens": [
        "--font-sans",
        "--text-body-md",
        "--content-primary"
      ]
    },
    "props": [
      {
        "name": "composer",
        "type": "ReactNode",
        "required": false,
        "description": "Composer rendered by `Chat`. With the default `\"stacked\"` placement it follows the\nchildren in the column; with `\"overlay\"` it sits above the transcript at the bottom edge."
      },
      {
        "name": "composerPlacement",
        "type": "undefined | \"stacked\" | \"overlay\"",
        "required": false,
        "defaultValue": "stacked",
        "description": "How `composer` is placed. `\"stacked\"` keeps the original column layout; `\"overlay\"`\nanchors the composer above the transcript and publishes its height as\n`--chat-composer-inset` on the root once measured; until then, including the server\nrender, the composer stays in normal flow. Defaults to `\"stacked\"`."
      }
    ],
    "demos": [
      {
        "name": "Conversation",
        "code": "export const Conversation = () => {\n  const [value, setValue] = useState(\"Summarize the battery research\");\n\n  return (\n    <Chat className=\"w-full max-w-md\">\n      <MessageScroller label=\"对话\" className=\"h-64\">\n        <Message from=\"user\">\n          <Bubble>Wrenfield 最有力的宣传角度是什么？</Bubble>\n        </Message>\n        <Message\n          from=\"assistant\"\n          actions={\n            <TooltipProvider>\n              <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"复制\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <CopyIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>复制</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"重试\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <RetryIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>重试</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"不错\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <GoodIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>不错</TooltipContent>\n                </Tooltip>\n              </div>\n            </TooltipProvider>\n          }\n        >\n          电池续航是最有力的角度。我围绕它起草了三条广告。\n        </Message>\n        <Message from=\"assistant\" state=\"streaming\">\n          每周提示量超过 5,000 次\n        </Message>\n      </MessageScroller>\n      <PromptInput\n        label=\"消息\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => setValue(\"\")}\n      />\n    </Chat>\n  );\n};"
      },
      {
        "name": "ConversationOverlay",
        "code": "export const ConversationOverlay = () => {\n  const [value, setValue] = useState(\"\");\n\n  return (\n    <Chat\n      className=\"h-72 w-full max-w-md\"\n      composerPlacement=\"overlay\"\n      composer={\n        <ComposerLane>\n          <PromptInput\n            label=\"消息\"\n            value={value}\n            onValueChange={setValue}\n            onSubmit={() => setValue(\"\")}\n          />\n        </ComposerLane>\n      }\n    >\n      <MessageScroller label=\"对话\" stickToBottom className=\"min-h-0 flex-1\">\n        <Message from=\"user\">\n          <Bubble>Wrenfield 最有力的宣传角度是什么？</Bubble>\n        </Message>\n        <Message\n          from=\"assistant\"\n          actions={\n            <TooltipProvider>\n              <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"复制\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <CopyIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>复制</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"重试\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <RetryIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>重试</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"不错\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <GoodIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>不错</TooltipContent>\n                </Tooltip>\n              </div>\n            </TooltipProvider>\n          }\n        >\n          电池续航是最有力的角度。我围绕它起草了三条广告。\n        </Message>\n        <Message from=\"assistant\" state=\"streaming\">\n          每周提示量超过 5,000 次\n        </Message>\n      </MessageScroller>\n    </Chat>\n  );\n};"
      }
    ]
  },
  {
    "name": "Checkpoint",
    "slug": "checkpoint",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "扁平对话检查点行：旗帜图标、标题、可选 meta 与恢复前的 Restore Button；恢复后图标提亮并显示已恢复文案。",
    "meta": {
      "name": "Checkpoint",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "扁平对话检查点行：旗帜图标、标题、可选 meta 与恢复前的 Restore Button；恢复后图标提亮并显示已恢复文案。",
      "whenToUse": "Agent 即将改动文件或进入关键分支前保存可回退点，并让用户一键恢复到该检查点、丢弃之后的对话与改动时。",
      "whenNotToUse": [
        {
          "case": "把一次工作步骤折叠成摘要",
          "useInstead": "Trace"
        },
        {
          "case": "需要确认对话框再执行不可逆操作",
          "useInstead": "Dialog"
        },
        {
          "case": "普通状态标签",
          "useInstead": "Badge"
        }
      ],
      "variants": {},
      "states": {
        "saved": "已保存：旗帜图标用 content.tertiary，传入 onRestore 时尾部显示 text Button。",
        "restored": "已恢复：图标提亮到 content.secondary，尾部只显示已恢复文字，不再显示 Restore。",
        "no-action": "未传 onRestore 时只显示只读检查点行。",
        "disabled": "恢复进行中时 Restore 按钮禁用并降低透明度。",
        "reduced-motion": "组件没有动画；reduced motion 下外观与交互一致。"
      },
      "limits": {
        "title": "title 必填；单行省略但完整标题仍在 DOM 中。",
        "action": "onRestore 是唯一动作入口；恢复后的消息裁剪与状态切换由调用方负责。",
        "shape": "行使用 rounded-md 扁平布局，Restore 使用 Button text xs 全圆角，不嵌套卡片。",
        "labels": "需要本地化时传入 restoreLabel 与 restoredLabel。"
      },
      "aliases": [
        "checkpoint row",
        "restore point",
        "revert checkpoint"
      ],
      "replaces": [
        "手写恢复点卡片与回退按钮"
      ],
      "example": "<Checkpoint title=\"Checkpoint before editing files\" meta=\"3 files\" onRestore={restore} />",
      "counterExample": "<Checkpoint title=\"\" onRestore={restore} />（title 必填）",
      "tokens": [
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--font-sans",
        "--text-caption",
        "--text-label-sm",
        "--text-label-md",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Visible checkpoint title, e.g. \"Checkpoint before editing files\". Required."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing metadata, such as file count or time."
      },
      {
        "name": "state",
        "type": "undefined | \"saved\" | \"restored\"",
        "required": false,
        "defaultValue": "saved",
        "description": "Whether the checkpoint is saved or has been restored. Defaults to \"saved\"."
      },
      {
        "name": "onRestore",
        "type": "(() => void)",
        "required": false,
        "description": "Called when the Restore action is pressed. The action is hidden without it."
      },
      {
        "name": "restoreLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Restore",
        "description": "Visible Restore button label. Defaults to \"Restore\"."
      },
      {
        "name": "restoredLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Restored",
        "description": "Visible word shown after the checkpoint has been restored. Defaults to \"Restored\"."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disable the Restore action while a restore is already in flight."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the row."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "RestorableCheckpoint",
        "code": "export const RestorableCheckpoint = () => {\n  const [restored, setRestored] = useState(false);\n  return (\n    <div className=\"w-full max-w-lg\">\n      <Checkpoint\n        title=\"改动文件前的检查点\"\n        meta=\"3 个文件\"\n        restoreLabel=\"恢复\"\n        restoredLabel=\"已恢复\"\n        state={restored ? \"restored\" : \"saved\"}\n        onRestore={() => setRestored(true)}\n      />\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "CodeBlock",
    "slug": "code-block",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "带语言标签与图标复制按钮的代码块表面：按语言用 Shiki 异步高亮令牌，复制按钮带 Tooltip 与固定尺寸反馈、role=status 播报，可选行号，全部样式来自语义与排版 token。",
    "meta": {
      "name": "CodeBlock",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "带语言标签与图标复制按钮的代码块表面：按语言用 Shiki 异步高亮令牌，复制按钮带 Tooltip 与固定尺寸反馈、role=status 播报，可选行号，全部样式来自语义与排版 token。",
      "whenToUse": "在回答或文档里展示一段围栏代码，并让读者复制原始代码不带上行号。",
      "whenNotToUse": [
        {
          "case": "只需要一个行内代码片段",
          "useInstead": "Markdown 的行内 code"
        },
        {
          "case": "需要编辑代码或文本",
          "useInstead": "Textarea"
        },
        {
          "case": "只是一段普通引用或说明",
          "useInstead": "Card 或 Text"
        }
      ],
      "variants": {},
      "states": {
        "idle": "未复制：复制图标按钮处于空闲态，悬停或聚焦显示 Tooltip。",
        "copied": "复制成功：按钮切换为对勾，Tooltip 与 aria-label 更新为已复制，并通过 role=status 播报。",
        "failed": "复制失败：按钮显示错误图标并转为 error 色，Tooltip 与 aria-label 更新为复制失败，保持可点击并通过 role=status 播报。",
        "line-numbers": "可选非选中行号列，aria-hidden 且不进入复制文本。",
        "reduced-motion": "按钮颜色过渡移除，复制状态仍立刻更新。",
        "highlighted": "已高亮：Shiki 令牌颜色通过 --shiki-* 变量映射到语义 token；加载中、纯文本、未知语言或失败时渲染同一文本的纯代码，布局不变。"
      },
      "limits": {
        "copy": "复制只写入 Async Clipboard API；失败必须同时给出可见错误图标、error 色、Tooltip 文案与 role=status 播报，不能只静默失败；成功反馈 2 秒、失败反馈 4 秒，重复点击重新计时。",
        "line-numbers": "行号不进入复制文本，也不被辅助技术读取。",
        "width": "复制按钮是 28px 图标按钮，按 copy / copied / failed 状态切换图标与接入 Tooltip，不改变宽度、不禁用，重复点击会重置计时。",
        "highlight": "语法高亮在客户端按需加载 Shiki（JavaScript regex 引擎），按 language 与 code 缓存令牌；不支持的标签或加载失败回退为纯文本。令牌颜色只引用语义 token，主题切换不重新分词。",
        "header": "头部使用 py-2 ps-4 pe-2：28px 复制按钮的 14px 图标距顶部与右侧视觉效果均为 15px，语言标签左边距保持 16px。"
      },
      "aliases": [
        "code surface",
        "code snippet",
        "代码块"
      ],
      "replaces": [
        "手写 pre + 复制按钮"
      ],
      "example": "<CodeBlock language=\"tsx\" lineNumbers code=\"const total = items.length;\" />",
      "counterExample": "<CodeBlock code=\"…\" lineNumbers /> 时把行号也复制进剪贴板（行号必须 aria-hidden 且只展示）",
      "tokens": [
        "--surface-raised",
        "--surface-raised-high",
        "--content-primary",
        "--content-secondary",
        "--accent-text",
        "--error-base",
        "--focus-ring",
        "--rounded-lg",
        "--rounded-full",
        "--text-code",
        "--text-caption",
        "--text-label-sm",
        "--font-mono",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--content-tertiary",
        "--success-base",
        "--warning-base",
        "--info-base",
        "--surface-default",
        "--rounded-md",
        "--elevation-overlay-shadow"
      ]
    },
    "props": [
      {
        "name": "code",
        "type": "string",
        "required": true,
        "description": "Code text to display and copy. Required."
      },
      {
        "name": "language",
        "type": "string",
        "required": false,
        "defaultValue": "text",
        "description": "Language label shown in the header. Defaults to \"text\"."
      },
      {
        "name": "lineNumbers",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Show a non-selectable line-number gutter beside the code. Defaults to false."
      },
      {
        "name": "highlight",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Syntax-highlight the code with the lazy Shiki tokenizer. Defaults to true;\nplain labels, unknown languages and load failures keep plain code."
      },
      {
        "name": "labels",
        "type": "CodeBlockLabels",
        "required": false,
        "description": "Localized copy feedback labels."
      }
    ],
    "demos": [
      {
        "name": "LanguageAndCopy",
        "code": "export const LanguageAndCopy = () => (\n  <div className=\"w-full max-w-md\">\n    <CodeBlock language=\"ts\" code={SAMPLE} />\n  </div>\n);"
      },
      {
        "name": "NumberedLines",
        "code": "export const NumberedLines = () => (\n  <div className=\"w-full max-w-md\">\n    <CodeBlock language=\"ts\" code={SAMPLE} lineNumbers />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "ComposerLane",
    "slug": "composer-lane",
    "category": "Conversation",
    "status": "stable",
    "since": "0.9.0",
    "description": "浮层 composer 的底部通道表面：外壳上方保持透明，让 transcript 内容只被 composer 自身的圆角表面遮挡；仅外壳下方一条 12px 条带使用 surface.page，且整个通道不接收指针事件。",
    "meta": {
      "name": "ComposerLane",
      "category": "Conversation",
      "status": "stable",
      "since": "0.9.0",
      "description": "浮层 composer 的底部通道表面：外壳上方保持透明，让 transcript 内容只被 composer 自身的圆角表面遮挡；仅外壳下方一条 12px 条带使用 surface.page，且整个通道不接收指针事件。",
      "whenToUse": "把 PromptInput 或其他 composer 以绝对定位悬浮在滚动 transcript 上方时，作为 composer 的外层通道容器。",
      "whenNotToUse": [
        {
          "case": "composer 位于正常文档流中",
          "useInstead": "直接使用 PromptInput，不需要浮层通道"
        },
        {
          "case": "需要完整页面级滚动遮罩或顶部渐进模糊",
          "useInstead": "ProgressiveBlur"
        }
      ],
      "variants": {},
      "states": {
        "transparent": "默认通道外壳上方完全透明，不绘制任何矩形背景。",
        "strip": "仅底部 12px 条带使用 surface.page，遮住外壳下方可能露出的滚动内容。",
        "rail": "rail / railEnd 在精细指针设备上为对话侧边轨道预留 3.5rem 内边距。"
      },
      "limits": {
        "pointer-events": "通道本身 pointer-events: none；交互由其子元素（例如 PromptInput 的 shell）负责重新开启。",
        "background": "只绘制底部条带；如果外层背景不是 surface.page，请通过 className 覆盖背景而不是改通道内部颜色。",
        "inset": "配合 Chat overlay 与 MessageScroller 的 --chat-composer-inset 使用：滚动内容底部预留量必须等于通道高度。",
        "rail": "rail / railEnd 只在 pointer: fine 下生效；railEnd 另要求视口至少 40rem。",
        "alignment": "壳体左右边界必须与 transcript 文本列一致：通道横向 padding 需等于 MessageScroller 的 p-2（8px）加内容列内边距/轨道 gutter，max-width 应包含这些 padding；rail/railEnd 只预留 3.5rem 轨道 gutter，列内边距不同时需在 className 覆盖。",
        "clearance": "默认顶部 padding 为 0.5rem（8px），与 MessageScroller 底部 p-2（8px）叠加成壳体上方 16px 留白；不要用 pt-0 清零，也不要再叠加额外留白带。"
      },
      "aliases": [
        "composer lane",
        "overlay composer lane",
        "输入区通道"
      ],
      "replaces": [
        "手写绝对定位底部通道 + 整块背景"
      ],
      "example": "<Chat composerPlacement=\"overlay\" composer={<ComposerLane className=\"mx-auto max-w-3xl\"><PromptInput … /></ComposerLane>}>…</Chat>",
      "tokens": [
        "--surface-page"
      ],
      "counterExample": "<div className=\"bg-surface-page\"><PromptInput … /></div>（整块矩形背景会在圆角外盖住 transcript 内容）"
    },
    "props": [
      {
        "name": "rail",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Reserve the transcript's left rail gutter on fine pointers."
      },
      {
        "name": "railEnd",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Reserve the matching right gutter on fine pointers."
      }
    ],
    "demos": [
      {
        "name": "OverlayComposer",
        "code": "export const OverlayComposer = () => {\n  const [value, setValue] = useState(\"\");\n  const [sent, setSent] = useState<string | null>(null);\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <Chat\n        className=\"h-72 w-full overflow-hidden rounded-lg border border-border-default bg-surface-page\"\n        composerPlacement=\"overlay\"\n        composer={\n          <ComposerLane className=\"mx-auto w-full max-w-sm\">\n            <PromptInput\n              label=\"消息\"\n              placeholder=\"继续输入…\"\n              value={value}\n              onValueChange={setValue}\n              onSubmit={() => {\n                setSent(value.trim() || \"空消息\");\n                setValue(\"\");\n              }}\n            />\n          </ComposerLane>\n        }\n      >\n        <MessageScroller label=\"对话\" stickToBottom className=\"min-h-0 flex-1\">\n          {LINES.map((line, index) => (\n            <Message key={line} from={index % 2 === 0 ? \"user\" : \"assistant\"}>\n              {index % 2 === 0 ? <Bubble>{line}</Bubble> : line}\n            </Message>\n          ))}\n        </MessageScroller>\n      </Chat>\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        {sent ? `已发送：${sent}` : \"通道上方透明，仅外壳与底部条带遮住滚动内容。\"}\n      </p>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Confirmation",
    "slug": "confirmation",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "内联授权卡：保留对话上下文，用 Allow / Deny 两个对等动作询问许可，并把结果以 role=status 播报。",
    "meta": {
      "name": "Confirmation",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "内联授权卡：保留对话上下文，用 Allow / Deny 两个对等动作询问许可，并把结果以 role=status 播报。",
      "whenToUse": "agent 准备执行有副作用的动作，需要用户在对话流里就地允许或拒绝时。",
      "whenNotToUse": [
        {
          "case": "必须阻断整个界面的确认",
          "useInstead": "Dialog"
        },
        {
          "case": "只是提示用户结果，不需要选择",
          "useInstead": "Toast 或 StatusIndicator"
        },
        {
          "case": "只是工具调用的详情展开",
          "useInstead": "ToolCall"
        }
      ],
      "variants": {
        "idle": "等待授权：显示等宽的 Allow / Deny 两个动作。",
        "approved": "已允许：用 success 色显示结果，role=status 播报。",
        "denied": "已拒绝：用 error 色显示结果，role=status 播报。"
      },
      "states": {
        "row-in": "挂载时用 row-in token 淡入上移；reduced motion 下不播放。"
      },
      "limits": {
        "actions": "两个动作等宽、同级；结果出现后不再渲染按钮。",
        "title": "title 必填并作为 group 的无障碍名称（aria-labelledby）。",
        "result": "result 由应用状态驱动；组件不自行改变结果。"
      },
      "aliases": [
        "approval-card",
        "permission card",
        "confirmation card"
      ],
      "replaces": [
        "阻塞式 confirm 弹窗"
      ],
      "example": "<Confirmation title=\"Publish 3 drafts?\" description=\"This makes them public.\" onAllow={allow} onDeny={deny} result={result} />",
      "counterExample": "onAllow 和 onDeny 共用同一个回调（两个动作必须可区分）",
      "tokens": [
        "--surface-default",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--success-base",
        "--error-base",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Inline permission question rendered as the card heading. Required."
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "description": "Supporting consequence text shown under the title."
      },
      {
        "name": "result",
        "type": "undefined | \"idle\" | \"approved\" | \"denied\"",
        "required": false,
        "defaultValue": "idle",
        "description": "Current approval state; idle renders the actions, approved/denied render the status line."
      },
      {
        "name": "onAllow",
        "type": "() => void",
        "required": true,
        "description": "Called when the user chooses the allow action."
      },
      {
        "name": "onDeny",
        "type": "() => void",
        "required": true,
        "description": "Called when the user chooses the deny action."
      },
      {
        "name": "allowLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Allow",
        "description": "Label of the allow action. Defaults to \"Allow\"."
      },
      {
        "name": "denyLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Deny",
        "description": "Label of the deny action. Defaults to \"Deny\"."
      },
      {
        "name": "approvedText",
        "type": "string",
        "required": false,
        "defaultValue": "Approved — the action is live",
        "description": "Status text announced after approval. Defaults to \"Approved — the action is live\"."
      },
      {
        "name": "deniedText",
        "type": "string",
        "required": false,
        "defaultValue": "Denied — nothing happened",
        "description": "Status text announced after denial. Defaults to \"Denied — nothing happened\"."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the card root."
      }
    ],
    "demos": [
      {
        "name": "Approval",
        "code": "export const Approval = () => {\n  const [result, setResult] = useState<\"idle\" | \"approved\" | \"denied\">(\"idle\");\n\n  return (\n    <Confirmation\n      title=\"Publish 3 drafts to Wrenfield?\"\n      description=\"This makes them public on your blog and newsletter.\"\n      result={result}\n      onAllow={() => setResult(\"approved\")}\n      onDeny={() => setResult(\"denied\")}\n    />\n  );\n};"
      }
    ]
  },
  {
    "name": "Context",
    "slug": "context",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "紧凑的上下文窗口用量控件：触发按钮显示标题与百分比，悬停或聚焦弹出确定进度条和可选的 token 分类明细。",
    "meta": {
      "name": "Context",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "紧凑的上下文窗口用量控件：触发按钮显示标题与百分比，悬停或聚焦弹出确定进度条和可选的 token 分类明细。",
      "whenToUse": "在 composer 工具栏或对话页脚显示真实上下文占用，并让用户悬停或聚焦查看当前 token 用量与分类明细时。",
      "whenNotToUse": [
        {
          "case": "进度可以简单写成文本且不需要明细",
          "useInstead": "Badge"
        },
        {
          "case": "工作没有已知完成度，只需要状态词",
          "useInstead": "StatusIndicator"
        },
        {
          "case": "确认或输入设置",
          "useInstead": "Dialog"
        }
      ],
      "variants": {},
      "states": {
        "resting": "默认只显示 Context 图标、标题与百分比，aria-label 包含完整用量。",
        "open": "悬停、聚焦或点击触发器打开用量卡：标题、used / limit、确定进度条与可选分类列表。",
        "clamped": "used 小于 0、limit 非正或非数字时按 0% 显示，不抛错也不渲染负数进度。",
        "reduced-motion": "浮层只做 opacity / scale，reduced motion 下立即显示与消失；进度条变化不做过渡。"
      },
      "limits": {
        "label": "label 必填，成为触发器与卡片的无障碍名称。",
        "values": "used 与 limit 传入真实 token 数；组件只读显示，不自行计算 tokenizer。",
        "breakdown": "items 可选，回调方负责按需要排序；每项需唯一 id 与可见 label。",
        "shape": "触发器使用全圆角 Button：默认 xs（28px），传入 size=\"sm\" 时与 PromptInput 工具栏的 40px 控件对齐；卡片使用 rounded-lg 与 elevation-overlay，不使用环形或圆点。"
      },
      "aliases": [
        "context window",
        "token usage",
        "usage popover"
      ],
      "replaces": [
        "手写 token 百分比圆环"
      ],
      "example": "<Context label=\"Context usage\" used={42000} limit={128000} items={[{ id: \"messages\", label: \"Messages\", tokens: 31200 }]} />",
      "counterExample": "<Context label=\"\" used={-10} limit={0} />（label 必填；非法数值按 0% 显示）",
      "tokens": [
        "--surface-muted",
        "--content-primary",
        "--content-secondary",
        "--accent-base",
        "--border-default",
        "--focus-ring",
        "--rounded-full",
        "--rounded-lg",
        "--text-caption",
        "--text-label-sm",
        "--text-body-sm",
        "--font-mono",
        "--elevation-overlay-shadow",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the usage trigger and card. Required."
      },
      {
        "name": "size",
        "type": "undefined | \"xs\" | \"sm\"",
        "required": false,
        "defaultValue": "xs",
        "description": "Trigger height on the shared button scale. Defaults to \"xs\"; use \"sm\" in a full composer toolbar."
      },
      {
        "name": "used",
        "type": "number",
        "required": true,
        "description": "Tokens currently counted against the window."
      },
      {
        "name": "limit",
        "type": "number",
        "required": true,
        "description": "Total context window size in tokens."
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "defaultValue": "Context",
        "description": "Visible trigger label. Defaults to \"Context\"."
      },
      {
        "name": "items",
        "type": "ContextBreakdownItem[]",
        "required": false,
        "description": "Optional token breakdown rows shown in the card, largest listed first by the caller."
      },
      {
        "name": "unit",
        "type": "string",
        "required": false,
        "defaultValue": "tokens",
        "description": "Unit shown after token counts. Defaults to \"tokens\"."
      },
      {
        "name": "usageLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Context usage",
        "description": "Progress bar label inside the card. Defaults to \"Context usage\"."
      },
      {
        "name": "breakdownLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Token breakdown",
        "description": "Accessible name of the breakdown list. Defaults to \"Token breakdown\"."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start the usage card open when uncontrolled."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ContextUsage",
        "code": "export const ContextUsage = () => (\n  <div className=\"flex w-full max-w-lg items-center justify-between gap-3\">\n    <p className=\"min-w-0 text-body-sm text-content-secondary\">\n      上下文用量放在 composer 工具栏的末尾。\n    </p>\n    <Context\n      label=\"上下文用量\"\n      title=\"上下文\"\n      unit=\"tokens\"\n      usageLabel=\"上下文用量\"\n      breakdownLabel=\"Token 分类\"\n      used={42000}\n      limit={128000}\n      items={[\n        { id: \"system\", label: \"系统提示词\", tokens: 4200 },\n        { id: \"tools\", label: \"工具\", tokens: 6800 },\n        { id: \"messages\", label: \"消息\", tokens: 25100 },\n        { id: \"attachments\", label: \"附件\", tokens: 5900 },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Diff",
    "slug": "diff",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "只读统一 Diff 表面：可选文件路径头、旧/新行号栏、无障碍隐藏的 +/- 标记与行内容；新增/删除行用 success/error 语义容器着色。",
    "meta": {
      "name": "Diff",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "只读统一 Diff 表面：可选文件路径头、旧/新行号栏、无障碍隐藏的 +/- 标记与行内容；新增/删除行用 success/error 语义容器着色。",
      "whenToUse": "在 FileTree 或改动摘要旁展示选中文件的真实增删行，让读者在不离开对话的情况下检查改动。",
      "whenNotToUse": [
        {
          "case": "整段普通代码而不是逐行改动",
          "useInstead": "CodeBlock"
        },
        {
          "case": "需要编辑内容",
          "useInstead": "Textarea"
        },
        {
          "case": "文件列表或树本身",
          "useInstead": "FileTree"
        }
      ],
      "variants": {},
      "states": {
        "added": "新增行：success 容器背景与前景色，前缀 +，屏幕阅读器先读 Added。",
        "removed": "删除行：error 容器背景与前景色，前缀 -，屏幕阅读器先读 Removed。",
        "context": "上下文行：surface.raised 背景与 content.primary 文本。",
        "header": "传入 path 或 meta 时显示 40px 头部；都没有时只显示行列表。",
        "overflow": "长行不换行，在组件内部横向滚动，不撑破外层内容列。",
        "reduced-motion": "组件没有动画，reduced motion 下外观完全一致。"
      },
      "limits": {
        "label": "label 必填，成为 Diff 表面的无障碍名称。",
        "lines": "lines 由调用方按顺序提供；组件不做 Diff 算法，也不读取文件。",
        "prefix": "每行 content 不包含 +/- 前缀；前缀与行号对辅助技术隐藏，增删含义通过 sr-only 文本补充。",
        "palette": "新增/删除只用 success/error 容器 token，不使用原始红绿颜色。"
      },
      "aliases": [
        "unified diff",
        "code diff",
        "patch view"
      ],
      "replaces": [
        "手写红绿 Diff 表格"
      ],
      "example": "<Diff label=\"Change in src/app.tsx\" path=\"src/app.tsx\" lines={[{ type: \"context\", oldLine: 1, newLine: 1, content: \"const ready = true;\" }, { type: \"added\", newLine: 2, content: \"return ready;\" }]} />",
      "counterExample": "<Diff label=\"Change\" lines={[{ type: \"added\", newLine: 1, content: \"+const x = 1;\" }]} />（content 不要自带 + 前缀）",
      "tokens": [
        "--surface-raised",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--success-container",
        "--success-container-foreground",
        "--error-container",
        "--error-container-foreground",
        "--rounded-lg",
        "--font-mono",
        "--text-code",
        "--text-caption",
        "--text-label-sm"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the diff surface. Required."
      },
      {
        "name": "path",
        "type": "string",
        "required": false,
        "description": "Visible file path in the header; the header is omitted when path and meta are absent."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing header metadata, such as \"+3 −1\"."
      },
      {
        "name": "lines",
        "type": "DiffLine[]",
        "required": true,
        "description": "Ordered diff lines."
      },
      {
        "name": "labels",
        "type": "DiffLabels",
        "required": false,
        "description": "Localized assistive prefixes for added and removed lines."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the surface."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "UnifiedDiff",
        "code": "export const UnifiedDiff = () => (\n  <div className=\"w-full max-w-lg\">\n    <Diff\n      label=\"src/sync.ts 的改动\"\n      path=\"src/sync.ts\"\n      meta=\"+1 −1\"\n      lines={LINES}\n      labels={{ added: \"新增\", removed: \"删除\" }}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "FileTree",
    "slug": "file-tree",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "按路径分组改动文件树的扁平列表：文件夹原地展开/折叠，文件行显示字母状态与可选统计，可选中文件。",
    "meta": {
      "name": "FileTree",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "按路径分组改动文件树的扁平列表：文件夹原地展开/折叠，文件行显示字母状态与可选统计，可选中文件。",
      "whenToUse": "Agent 修改多个文件后，用紧凑树展示新增、修改、删除与重命名的文件，并允许选择文件查看对应 Diff。",
      "whenNotToUse": [
        {
          "case": "展示单段代码或 Diff 内容",
          "useInstead": "CodeBlock"
        },
        {
          "case": "只是普通链接列表",
          "useInstead": "Sources"
        },
        {
          "case": "需要完整文件浏览器或真实文件系统操作",
          "useInstead": "Card"
        }
      ],
      "variants": {},
      "states": {
        "expanded": "文件夹默认展开；点击文件夹按钮原地折叠或展开，aria-expanded 同步更新。",
        "selected": "selectedId 对应的文件行使用 surface.muted 背景并带 aria-current=\"true\"。",
        "static": "未提供 onSelect 时文件行是静态 div，不进入 tab 顺序也不伪装成按钮。",
        "status": "状态只在文件名前显示 A / M / D / R 字母，紧邻 sr-only 状态词，不使用彩色圆点。",
        "empty": "items 为空时不渲染任何内容。",
        "reduced-motion": "颜色与 chevron 旋转过渡移除，展开与选中状态仍立即更新。"
      },
      "limits": {
        "label": "label 必填，成为文件列表的无障碍名称。",
        "paths": "path 使用正斜杠分隔；组件按路径段自动分组，不访问文件系统。",
        "ids": "每项 id 必须唯一；onSelect 回传 id，由调用方决定选中的文件。",
        "shape": "行使用 rounded-md 表面按钮并显式 data-shape=\"surface\"，不改成圆形动作按钮。"
      },
      "aliases": [
        "changed files",
        "changes tree",
        "diff file tree"
      ],
      "replaces": [
        "手写文件路径列表 + 状态圆点"
      ],
      "example": "<FileTree label=\"Changed files\" selectedId=\"chat\" onSelect={setSelected} items={[{ id: \"chat\", path: \"src/chat.tsx\", status: \"modified\", meta: \"+12 −4\" }]} />",
      "counterExample": "<FileTree label=\"Changed files\" items={[{ id: \"a\", path: \"src/a.ts\", status: \"added\" }]} onSelect={undefined} />（未提供 onSelect 时不渲染可点击按钮）",
      "tokens": [
        "--surface-muted",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--accent-text",
        "--success-base",
        "--error-base",
        "--warning-base",
        "--focus-ring",
        "--rounded-md",
        "--font-mono",
        "--text-caption",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the file list. Required."
      },
      {
        "name": "items",
        "type": "FileTreeItem[]",
        "required": true,
        "description": "File changes to render as a tree grouped by path segments."
      },
      {
        "name": "selectedId",
        "type": "string",
        "required": false,
        "description": "Selected file id; matching file gets aria-current."
      },
      {
        "name": "onSelect",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called when a file row is activated. Rows are buttons only when provided."
      },
      {
        "name": "labels",
        "type": "Partial<Record<FileChangeStatus, string>>",
        "required": false,
        "description": "Localized status names for assistive text."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ChangedFiles",
        "code": "export const ChangedFiles = () => {\n  const [selected, setSelected] = useState(\"chat\");\n  return (\n    <div className=\"w-full max-w-md\">\n      <FileTree\n        label=\"改动文件\"\n        labels={{ added: \"新增\", modified: \"修改\", removed: \"删除\", renamed: \"重命名\" }}\n        items={FILES}\n        selectedId={selected}\n        onSelect={setSelected}\n      />\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "InlineCitation",
    "slug": "inline-citation",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "安静的行内引用文字触发器；无描边圆形徽章，悬停或聚焦时弹出带 overlay 层级的来源卡。",
    "meta": {
      "name": "InlineCitation",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "安静的行内引用文字触发器；无描边圆形徽章，悬停或聚焦时弹出带 overlay 层级的来源卡。",
      "whenToUse": "在回答正文里标注来源，并让读者就地从简短引用查看来源标题与域名。",
      "whenNotToUse": [
        {
          "case": "来源需要独立阅读全文或长列表",
          "useInstead": "Sources 或页面脚注区域"
        },
        {
          "case": "需要在多个来源之间切换的复杂弹层",
          "useInstead": "HoverCard"
        },
        {
          "case": "只是标签或状态词",
          "useInstead": "Badge"
        }
      ],
      "variants": {},
      "states": {
        "closed": "默认：触发器以 accent 文字的紧凑圆角行内按钮显示。",
        "open": "悬停或聚焦触发器时来源卡打开；受控时由 open / onOpenChange 驱动。",
        "reduced-motion": "来源卡直接显示或隐藏，去掉位移、缩放与淡入淡出。"
      },
      "limits": {
        "label": "label 必填，成为引用触发器的无障碍名称，例如 Source 1: wrenfield.com。",
        "trigger": "使用 Button text / xs 的紧凑行内样式，不套圆形描边徽章；标签保持简短。",
        "elevation": "来源卡使用 elevation-overlay 阴影与 surface.default，不是第二个可聚焦动作。"
      },
      "aliases": [
        "citation trigger",
        "source pill",
        "inline reference"
      ],
      "replaces": [
        "手写 sup 脚注 + 自建 popover"
      ],
      "example": "<InlineCitation label=\"Source 1: wrenfield.com\" domain=\"wrenfield.com\" title=\"E-bike battery guide\">1</InlineCitation>",
      "counterExample": "<InlineCitation domain=\"wrenfield.com\" title=\"…\">1</InlineCitation>（label 必填）",
      "tokens": [
        "--surface-default",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--accent-text",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--rounded-full",
        "--rounded-md",
        "--text-caption",
        "--text-label-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name, e.g. \"Source 1: wrenfield.com\". Required."
      },
      {
        "name": "domain",
        "type": "string",
        "required": true,
        "description": "Source domain shown on the first line of the source card."
      },
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Source title shown on the second line of the source card."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": true,
        "description": "Visible pill content, typically a short citation number or label."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled open state of the source card."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when hover or focus requests the source card to open or close."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the inline citation trigger."
      }
    ],
    "demos": [
      {
        "name": "Citations",
        "code": "export const Citations = () => (\n  <p className=\"w-full max-w-md text-body-md text-content-primary\">\n    Battery life{\" \"}\n    <InlineCitation\n      label=\"Source 1: wrenfield.com\"\n      domain=\"wrenfield.com\"\n      title=\"E-bike battery life and health: the 2026 buyer guide\"\n    >\n      1\n    </InlineCitation>{\" \"}\n    is the strongest angle for Wrenfield.\n  </p>\n);"
      }
    ]
  },
  {
    "name": "Markdown",
    "slug": "markdown",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "把助手回答渲染为 GFM：标题、列表、表格、引用、链接、行内 code 与带语法高亮的围栏代码，可选 KaTeX 公式与 Mermaid 图表；默认忽略原始 HTML、校验链接协议，流式回答中新到达的词会模糊浮现。",
    "meta": {
      "name": "Markdown",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "把助手回答渲染为 GFM：标题、列表、表格、引用、链接、行内 code 与带语法高亮的围栏代码，可选 KaTeX 公式与 Mermaid 图表；默认忽略原始 HTML、校验链接协议，流式回答中新到达的词会模糊浮现。",
      "whenToUse": "渲染助手回答、文档片段或任何作者编写的 Markdown 正文，需要 bdesign 排版、安全链接与引用胶囊时使用。",
      "whenNotToUse": [
        {
          "case": "只有一两句纯文本、不需要 Markdown 结构",
          "useInstead": "Text"
        },
        {
          "case": "短句打字机开场或单块流式片段",
          "useInstead": "StreamingText"
        },
        {
          "case": "代码块本身",
          "useInstead": "CodeBlock"
        }
      ],
      "variants": {},
      "states": {
        "static": "静态正文：块在挂载时按 stream-in 淡入一次，之后不再重播。",
        "streaming": "流式回答：根节点 aria-busy；新到达的纯文本词或字素按 150ms blur-in 浮现，旧文本不重播；流式回答不渲染末尾光标。未闭合的 $$ 块按待定文本显示、未闭合围栏按纯代码块显示，闭合后才渲染 KaTeX/Mermaid。",
        "flash": "已提交的 bold、链接与行内 code 用 markdown-flash 闪一次。",
        "reduced-motion": "模糊浮现与块淡入移除，文字立即完整显示，闪烁 token 保留静态 accent-container 底色。",
        "math": "公式：$...$ 与 $$...$$ 经 remark-math 与 rehype-katex 渲染；解析错误保留源文本。",
        "diagram": "Mermaid：```mermaid 围栏先以 CodeBlock 显示源码，客户端渲染成功后替换为角色 img 的图；解析失败保留源码并播报错误。"
      },
      "limits": {
        "html": "原始 HTML 一律忽略，不加载 rehype-raw；需要 HTML 时由调用方另行清洗。",
        "links": "链接只允许 http(s)、mailto、tel、相对地址与 citation:；其他协议输出为空。",
        "citations": "只有 citations 中存在对应 id 的 citation: 链接才渲染 InlineCitation，缺失时退化为纯文本。",
        "streaming": "flash 只在语义块提交时触发；组件不做增量 Markdown 解析。blur-in 跳过 code、表格、原始 HTML、math 与 svg，整段替换会重置前缀；流式回答不渲染末尾光标。未闭合的数学块与围栏保持纯文本/纯代码，不在每个 chunk 上重跑 KaTeX 或 Mermaid。",
        "math": "math 默认 true；关闭后 $ 语法按普通文本输出。KaTeX 渲染 HTML+MathML，样式与字体随包发布。",
        "mermaid": "mermaid 默认 true；关闭后 mermaid 围栏按普通代码块渲染。Mermaid 在客户端按需加载，颜色读取语义 token 并在文档主题切换时重绘；解析失败保留源码回退。",
        "highlight": "围栏代码由 CodeBlock 异步高亮；令牌颜色映射语义 token，加载中和失败时显示纯代码。"
      },
      "aliases": [
        "markdown answer",
        "assistant markdown",
        "Markdown 正文",
        "streaming markdown blur",
        "katex",
        "mermaid",
        "math markdown"
      ],
      "replaces": [
        "手写 markdown 解析与 dangerouslySetInnerHTML"
      ],
      "example": "<Markdown citations={{ \"source-1\": { label: \"Source 1: wrenfield.com\", domain: \"wrenfield.com\", title: \"Deploy timings\" } }}>{\"The slowdown started with **the 14:05 deploy**[1](citation:source-1).\"}</Markdown>",
      "counterExample": "<Markdown>{\"<script>alert(1)</script>\"}</Markdown>（原始 HTML 被忽略，不执行）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--surface-raised",
        "--border-default",
        "--border-strong",
        "--accent-text",
        "--accent-container",
        "--focus-ring",
        "--font-sans",
        "--font-mono",
        "--text-headline-lg",
        "--text-headline-md",
        "--text-headline-sm",
        "--text-label-sm",
        "--text-label-sm--font-weight",
        "--text-body-md",
        "--text-body-sm",
        "--text-code",
        "--rounded-sm",
        "--rounded-md",
        "--rounded-lg",
        "--motion-stream-in-duration",
        "--motion-stream-in-timing-function",
        "--motion-blur-in-duration",
        "--motion-blur-in-timing-function",
        "--motion-markdown-flash-duration",
        "--motion-markdown-flash-timing-function",
        "--content-tertiary",
        "--success-base",
        "--warning-base",
        "--info-base",
        "--error-base",
        "--surface-default",
        "--surface-raised-high"
      ]
    },
    "props": [
      {
        "name": "children",
        "type": "string",
        "required": true,
        "description": "Markdown (GFM) source. Raw HTML is ignored."
      },
      {
        "name": "citations",
        "type": "Record<string, MarkdownCitation>",
        "required": false,
        "description": "Citation sources keyed by id. Markdown links to `citation:<id>` (inline or\nreference-style) render as InlineCitation pills; missing ids render the link\ntext without a link."
      },
      {
        "name": "streaming",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Streaming answer: mark the answer busy and blur in newly arrived plain text."
      },
      {
        "name": "flash",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Flash committed markdown tokens (bold, links, inline code) once with\nmarkdown-flash; under reduced motion they keep an accent container fill."
      },
      {
        "name": "math",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Render `$...$` and `$$...$$` math with KaTeX. Defaults to true; parse errors\nkeep the source text instead of throwing."
      },
      {
        "name": "mermaid",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Render fenced `mermaid` code as a diagram through the client-only Mermaid\nrenderer; the source renders through CodeBlock while loading or on error.\nDefaults to true."
      },
      {
        "name": "diagramLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Mermaid diagram",
        "description": "Accessible name of rendered diagrams. Defaults to \"Mermaid diagram\"."
      },
      {
        "name": "diagramErrorLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Could not render diagram.",
        "description": "Error text under a diagram whose source failed to render. Defaults to \"Could not render diagram.\"."
      },
      {
        "name": "codeLabels",
        "type": "CodeBlockLabels",
        "required": false,
        "description": "Labels forwarded to copy buttons in fenced code blocks."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the rendered root."
      }
    ],
    "demos": [
      {
        "name": "Answer",
        "code": "export const Answer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown\n      citations={CITATIONS}\n      codeLabels={{ copy: \"复制代码\", copied: \"已复制\", failed: \"复制失败\", ariaLabel: \"复制代码\" }}\n    >\n      {ANSWER}\n    </Markdown>\n  </div>\n);"
      },
      {
        "name": "StreamingAnswer",
        "code": "export const StreamingAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown citations={CITATIONS} streaming flash>\n      {\"电池续航[1](citation:battery)是**最有说服力的角度**。\"}\n    </Markdown>\n  </div>\n);\n\nconst MATH_ANSWER = [\n  \"能量守恒写作 $E = mc^2$，高斯积分给出：\",\n  \"\",\n  \"$$\",\n  \"\\\\int_0^\\\\infty e^{-x^2}\\\\,dx = \\\\frac{\\\\sqrt{\\\\pi}}{2}\",\n  \"$$\",\n].join(\"\\n\");\n\nconst DIAGRAM_ANSWER = [\n  \"回答生成流程：\",\n  \"\",\n  \"```mermaid\",\n  \"flowchart LR\",\n  '  P[\"提示词\"] --> M[\"模型\"]',\n  '  M --> A[\"回答\"]',\n  \"```\",\n].join(\"\\n\");"
      },
      {
        "name": "MathAnswer",
        "code": "export const MathAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown>{MATH_ANSWER}</Markdown>\n  </div>\n);"
      },
      {
        "name": "DiagramAnswer",
        "code": "export const DiagramAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown diagramLabel=\"流程示意图\" diagramErrorLabel=\"图表渲染失败。\">\n      {DIAGRAM_ANSWER}\n    </Markdown>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Message",
    "slug": "message",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "一条对话轮次行：按 from 决定对齐，承载 state 的流式/失败语义、操作栏与行内重试；本身不绘制气泡表面。",
    "meta": {
      "name": "Message",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "一条对话轮次行：按 from 决定对齐，承载 state 的流式/失败语义、操作栏与行内重试；本身不绘制气泡表面。",
      "whenToUse": "在对话记录里渲染单条用户、助手或系统轮次，并提供悬停/聚焦操作与错误重试；用户气泡用 Bubble 组合，助手回答用 Markdown 组合。",
      "whenNotToUse": [
        {
          "case": "整段对话需要滚动与贴底跟随",
          "useInstead": "MessageScroller"
        },
        {
          "case": "只需要一个通知或提示条",
          "useInstead": "Toast 或 Card"
        },
        {
          "case": "需要内联授权确认",
          "useInstead": "Confirmation"
        },
        {
          "case": "只需要气泡表面，不需要对齐、状态或操作",
          "useInstead": "Bubble"
        }
      ],
      "variants": {
        "user": "用户轮次：右对齐，内容由 Bubble 提供气泡表面。",
        "assistant": "助手轮次：左对齐，内容占满阅读宽度并直接渲染 Markdown。",
        "system": "系统提示：居中、纯文本，无气泡。"
      },
      "states": {
        "complete": "完成态，内容无状态标记。",
        "streaming": "生成中：内容体标记 aria-busy。",
        "error": "失败：保留已有文本，显示 role=alert 与行内 Retry，并轻微 shake。",
        "actionsOpen": "受控展开消息操作；不传时由 hover / focus 控制，隐藏时 inert。",
        "reduced-motion": "错误 shake 与操作栏淡入移除，其余语义不变。"
      },
      "limits": {
        "surface": "不自动包气泡；需要表面时显式组合 Bubble，助手回答不要套 Bubble。",
        "actions": "操作栏以 mt-2（8px）上间距挂在正文下方并保持固定 28px 行高；隐藏时 inert 且不进入 Tab 顺序。28px 图标操作在精细指针下用 -ms-1.5 光学左移 6px，使 16px 图标与正文左缘对齐；粗指针下重置并保留 44px 触控目标。",
        "error": "失败时不得清空已生成文本；Retry 必须在行内。",
        "label": "默认按发送者给出无障碍名称，可用 label 覆盖。"
      },
      "aliases": [
        "message row",
        "transcript turn",
        "消息轮次"
      ],
      "replaces": [
        "手写消息气泡 + 悬停操作条"
      ],
      "example": "<Message from=\"user\"><Bubble>Why is the checkout deploy so slow?</Bubble></Message>",
      "counterExample": "<Message from=\"assistant\" state=\"error\" onRetry={retry}>…</Message> 之外再弹 Toast（保留正文并在行内重试）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--error-base",
        "--focus-ring",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-shake-duration"
      ]
    },
    "props": [
      {
        "name": "from",
        "type": "\"user\" | \"assistant\" | \"system\"",
        "required": true,
        "description": "Sender role; controls alignment and whether content is a plain system notice."
      },
      {
        "name": "state",
        "type": "undefined | \"complete\" | \"streaming\" | \"error\"",
        "required": false,
        "defaultValue": "complete",
        "description": "Delivery state; streaming marks the body busy and error adds the inline retry row and shake."
      },
      {
        "name": "actions",
        "type": "ReactNode",
        "required": false,
        "description": "Toolbar slot. Kept in the DOM at a fixed height and inert while hidden."
      },
      {
        "name": "actionsOpen",
        "type": "boolean",
        "required": false,
        "description": "Controlled visibility of the actions row. When omitted, hover and focus control it."
      },
      {
        "name": "defaultActionsOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Initial visibility when the actions row is uncontrolled."
      },
      {
        "name": "onActionsOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when hover or focus asks the actions row to open or close."
      },
      {
        "name": "onRetry",
        "type": "(() => void)",
        "required": false,
        "description": "Called when the inline Retry action is pressed in the error state."
      },
      {
        "name": "retryLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Retry",
        "description": "Label of the inline retry action. Defaults to \"Retry\"."
      },
      {
        "name": "errorLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Response failed",
        "description": "Error message announced in the alert row. Defaults to \"Response failed\"."
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "description": "Accessible name for the message group. Defaults to the sender role."
      }
    ],
    "demos": [
      {
        "name": "Senders",
        "code": "export const Senders = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\">\n      <Bubble>Wrenfield 最有力的宣传角度是什么？</Bubble>\n    </Message>\n    <Message from=\"assistant\">电池续航是最有力的角度。</Message>\n    <Message from=\"system\">对话开始于 · 10:42</Message>\n  </div>\n);\n\nconst CopyIcon = () => (\n  <svg aria-hidden=\"true\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" className=\"size-4\">\n    <rect x=\"5.5\" y=\"5.5\" width=\"7\" height=\"8\" rx=\"1.5\" strokeWidth=\"1.25\" />\n    <path\n      d=\"M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5\"\n      strokeWidth=\"1.25\"\n      strokeLinecap=\"round\"\n    />\n  </svg>\n);\n\nconst RetryIcon = () => (\n  <svg\n    aria-hidden=\"true\"\n    viewBox=\"0 0 16 16\"\n    fill=\"none\"\n    stroke=\"currentColor\"\n    strokeWidth=\"1.5\"\n    strokeLinecap=\"round\"\n    strokeLinejoin=\"round\"\n    className=\"size-4\"\n  >\n    <path d=\"M13 8a5 5 0 1 1-1.5-3.5\" />\n    <path d=\"M13 2.5V5h-2.5\" />\n  </svg>\n);\n\nconst GoodIcon = () => (\n  <svg\n    aria-hidden=\"true\"\n    viewBox=\"0 0 16 16\"\n    fill=\"none\"\n    stroke=\"currentColor\"\n    strokeWidth=\"1.4\"\n    strokeLinecap=\"round\"\n    strokeLinejoin=\"round\"\n    className=\"size-4\"\n  >\n    <path d=\"M5.5 7v6H3V7h2.5ZM5.5 7l2.4-4.4a1.2 1.2 0 0 1 2.2.9L9.6 6h3a1.2 1.2 0 0 1 1.17 1.5l-.9 4A1.2 1.2 0 0 1 11.7 13H5.5\" />\n  </svg>\n);"
      },
      {
        "name": "Actions",
        "code": "export const Actions = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message\n      from=\"assistant\"\n      label=\"助手回答\"\n      actions={\n        <TooltipProvider>\n          <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"复制\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <CopyIcon />\n              </TooltipTrigger>\n              <TooltipContent>复制</TooltipContent>\n            </Tooltip>\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"重试\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <RetryIcon />\n              </TooltipTrigger>\n              <TooltipContent>重试</TooltipContent>\n            </Tooltip>\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"不错\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <GoodIcon />\n              </TooltipTrigger>\n              <TooltipContent>不错</TooltipContent>\n            </Tooltip>\n          </div>\n        </TooltipProvider>\n      }\n    >\n      电池续航是最有力的角度。我围绕它起草了三条广告。\n    </Message>\n  </div>\n);"
      },
      {
        "name": "ErrorRetry",
        "code": "export const ErrorRetry = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message\n      from=\"assistant\"\n      state=\"error\"\n      onRetry={() => {}}\n      retryLabel=\"重试\"\n      errorLabel=\"回复失败\"\n    >\n      Battery life is the strongest angle.\n    </Message>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "MessageRail",
    "slug": "message-rail",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "AI 对话的消息迷你地图：每条用户消息一个刻度，悬停或键盘预览后跳转。",
    "meta": {
      "name": "MessageRail",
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
          "useInstead": "在应用侧提供目录，并用 MessageScroller 承载消息"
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
        "railWidth": "固定 48px；命中 strip 在 start-3、宽 32px；刻度 24×2px 从 strip 左缘开始。",
        "previewWidth": "320px；user 单行省略，assistant 最多 3 行、60px。",
        "focus": "整条 rail 是一个原生 button；预览卡不抢焦点、不进入 tab 顺序。",
        "motion": "只使用 motion.state-change；只动 scale / translate / opacity。",
        "scrollOffset": "onJump 的定位由调用方负责：覆盖式 header 或顶部渐隐下，目标偏移应等于正文顶部 inset（滚动区上内边距 + 内容列上内边距，模板中为 8 + 64 = 72px），activeIndex 也使用同一值，避免目标落在 header 下。"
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
      "example": "<MessageRail label=\"Conversation messages\" items={items} activeIndex={activeIndex} onJump={(item, index) => jumpTo(index)} />",
      "counterExample": "<MessageRail items={items} onJump={() => {}} />（label 必填，预览动作需要无障碍名称）",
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
        "type": "MessageRailItem[]",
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
        "type": "(item: MessageRailItem, index: number) => void",
        "required": true,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ConversationRail",
        "code": "export const ConversationRail = () => {\n  const [activeIndex, setActiveIndex] = useState(0);\n  const [previewIndex, setPreviewIndex] = useState<number | null>(null);\n  const listRef = useRef<HTMLDivElement>(null);\n\n  const jumpToMessage = (index: number) => {\n    const root = listRef.current;\n    const region = root?.querySelector<HTMLElement>('[role=\"region\"]');\n    const column = root?.querySelector<HTMLElement>(\"[data-rail-column]\");\n    const target = root?.querySelector<HTMLElement>(`[data-rail-message=\"${index}\"]`);\n    if (!root || !region || !column || !target) return;\n\n    const top =\n      target.getBoundingClientRect().top -\n      region.getBoundingClientRect().top +\n      region.scrollTop -\n      topInsetFor(region, column);\n    const reduced = window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches;\n    region.scrollTo({ top, behavior: reduced ? \"auto\" : \"smooth\" });\n  };\n\n  useEffect(() => {\n    const root = listRef.current;\n    const region = root?.querySelector<HTMLElement>('[role=\"region\"]');\n    const column = root?.querySelector<HTMLElement>(\"[data-rail-column]\");\n    if (!root || !region || !column) return;\n    const anchors = Array.from(root.querySelectorAll<HTMLElement>(\"[data-rail-message]\"));\n    if (anchors.length === 0) return;\n    const update = () => {\n      const inset = topInsetFor(region, column);\n      const regionTop = region.getBoundingClientRect().top;\n      const remaining = region.scrollHeight - region.scrollTop - region.clientHeight;\n      if (remaining <= 40) {\n        setActiveIndex(anchors.length - 1);\n        return;\n      }\n      let next = 0;\n      anchors.forEach((anchor, anchorIndex) => {\n        if (anchor.getBoundingClientRect().top <= regionTop + inset) next = anchorIndex;\n      });\n      setActiveIndex(next);\n    };\n    region.addEventListener(\"scroll\", update, { passive: true });\n    const observer = typeof ResizeObserver !== \"undefined\" ? new ResizeObserver(update) : null;\n    observer?.observe(region);\n    update();\n    return () => {\n      region.removeEventListener(\"scroll\", update);\n      observer?.disconnect();\n    };\n  }, []);\n\n  return (\n    <div className=\"relative h-72 w-full max-w-md\">\n      <MessageScroller ref={listRef} label=\"Demo conversation\" className=\"h-full rounded-lg\">\n        <div\n          data-rail-column=\"\"\n          className=\"flex flex-col gap-3 ps-2 pe-2 pointer-fine:ps-12 pointer-fine:sm:pe-12\"\n        >\n          {RAIL_ITEMS.map((item, index) => (\n            <div key={item.id} className=\"flex flex-col gap-3\">\n              <Message from=\"user\" data-rail-message={index}>\n                <Bubble>{item.user}</Bubble>\n              </Message>\n              {item.assistant ? <Message from=\"assistant\">{item.assistant}</Message> : null}\n            </div>\n          ))}\n        </div>\n      </MessageScroller>\n      <MessageRail\n        label=\"Conversation message minimap\"\n        items={RAIL_ITEMS}\n        activeIndex={activeIndex}\n        previewIndex={previewIndex}\n        onPreviewIndexChange={setPreviewIndex}\n        onJump={(item, index) => {\n          setActiveIndex(RAIL_ITEMS.indexOf(item));\n          jumpToMessage(index);\n        }}\n      />\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "MessageScroller",
    "slug": "message-scroller",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "消息的可聚焦滚动区域；stickToBottom 时贴住最新消息，离开底部后提供 Jump to latest；底部会预留 --chat-composer-inset 以避开浮层 composer。",
    "meta": {
      "name": "MessageScroller",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "消息的可聚焦滚动区域；stickToBottom 时贴住最新消息，离开底部后提供 Jump to latest；底部会预留 --chat-composer-inset 以避开浮层 composer。",
      "whenToUse": "承载一条对话的多条消息，需要键盘可滚动的命名区域与可选的新消息跟随。",
      "whenNotToUse": [
        {
          "case": "只需要静态展示一段消息",
          "useInstead": "Message + 普通布局，不需要滚动区"
        },
        {
          "case": "页面本身滚动而不需要内部滚动区",
          "useInstead": "直接排列 Message"
        },
        {
          "case": "需要消息目录或定位控件",
          "useInstead": "MessageRail"
        }
      ],
      "variants": {},
      "states": {
        "stickToBottom": "新消息到达或重渲染后自动滚到底部；内容与视口尺寸变化（含异步内容和 composer inset 变化）也通过 ResizeObserver 重新贴底；用户向上滚轮、触摸上滑或滚出 40px 阈值时立即放手。",
        "jump": "离开底部后 Jump to latest 按钮可聚焦并可点击操作；回到阈值内时重新 inert 并淡出。",
        "composer-inset": "内容底部使用 var(--chat-composer-inset, 0px) 精确预留浮层 composer 高度，不叠加额外留白；Jump to latest 按钮 bottom 仍上移到 composer 上方 0.5rem。",
        "reduced-motion": "Jump to latest 的滚动使用 instant，按钮淡入淡出过渡移除。"
      },
      "limits": {
        "label": "label 必填，成为 role=region 的无障碍名称。",
        "threshold": "距底部 40px 内视为贴底；向上滚动后停止自动跟随。",
        "scrollbar": "保留原生滚动条；滚动区域可 Tab 聚焦并带 focus-visible 焦点环。",
        "inset": "未设置 --chat-composer-inset 时按 0px 处理，原有间距不变；该变量由 Chat 的 overlay composer 测量并写入。贴底时最后一条内容只与 composer 保留容器自身的内边距，避免出现大块空白。",
        "gutter": "横向 gutter 必须加在滚动内容内部，不要加在滚动容器本身；滚动区域应铺满内容面板到视口边缘，使原生滚动条像页面滚动一样贴在窗口右缘。",
        "resize": "stickToBottom 下观察内容 border-box 与滚动视口；异步内容、字体或 composer inset 引起的高度变化会重新贴底，读者离开底部后不再抢回滚动。"
      },
      "aliases": [
        "message list",
        "chat scroll region",
        "stick to bottom"
      ],
      "replaces": [
        "手写 div overflow-y-auto + 滚动监听"
      ],
      "example": "<MessageScroller label=\"Conversation\" stickToBottom className=\"h-64\">…</MessageScroller>",
      "counterExample": "<div className=\"overflow-y-auto\">…</div>（没有 label、不可聚焦，也没有新消息跟随）",
      "tokens": [
        "--content-primary",
        "--border-default",
        "--surface-default",
        "--focus-ring",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the scroll region. Required."
      },
      {
        "name": "stickToBottom",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Follow the newest message until the user scrolls away."
      },
      {
        "name": "jumpLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Jump to latest",
        "description": "Label of the button that returns to the newest message."
      }
    ],
    "demos": [
      {
        "name": "StickToBottom",
        "code": "export const StickToBottom = () => (\n  <MessageScroller label=\"Conversation messages\" stickToBottom className=\"h-56 w-full max-w-md\">\n    {[\n      \"I pulled the top 25 videos cited for this topic.\",\n      \"Three of them are from the same channel.\",\n      \"Draft 1: Do e-bike batteries lose range in cold weather?\",\n      \"Draft 2: How long should a charge really last?\",\n      \"Draft 3: Five habits that quietly drain your battery.\",\n      \"I grouped them by search intent.\",\n      \"Informational queries dominate the set.\",\n      \"Commercial queries are a smaller but warmer segment.\",\n    ].map((line, index) => (\n      <Message key={line} from={index % 3 === 0 ? \"user\" : \"assistant\"}>\n        {index % 3 === 0 ? <Bubble>{line}</Bubble> : line}\n      </Message>\n    ))}\n  </MessageScroller>\n);"
      }
    ]
  },
  {
    "name": "ModelSelector",
    "slug": "model-selector",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "受控的模型与推理强度选择器：同时展示两者时合并为一个紧凑触发按钮，用 Menu 的单选分组呈现，选中后保持菜单打开并只调用回调。",
    "meta": {
      "name": "ModelSelector",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "受控的模型与推理强度选择器：同时展示两者时合并为一个紧凑触发按钮，用 Menu 的单选分组呈现，选中后保持菜单打开并只调用回调。",
      "whenToUse": "在 PromptInput 的 toolbar 插槽或紧凑工具栏里切换模型与推理强度，且两者可以合并成一个触发标签时。",
      "whenNotToUse": [
        {
          "case": "只需要在少量互斥选项里选一个独立值",
          "useInstead": "Select"
        },
        {
          "case": "一组针对当前对象的命令动作",
          "useInstead": "Menu"
        },
        {
          "case": "输入时从远程搜索选项",
          "useInstead": "应用自己的 Combobox"
        }
      ],
      "variants": {},
      "states": {
        "idle": "空闲：触发按钮以 label-md 显示当前模型与强度（例如“Wrenfield 2 · Medium”），使用导航色文字与 ghost 静止态，悬停或聚焦时显示 state layer 并提升到主文字色。",
        "open": "打开：Menu 列出模型与推理强度两个单选分组，选中项带 aria-checked 与勾选标记。",
        "selecting": "选择：点击或键盘选择只触发 onModelChange / onEffortChange，菜单保持打开以便连续调整。",
        "disabled": "禁用：触发按钮禁用，点击不打开菜单。",
        "reduced-motion": "菜单开合过渡移除，选择与焦点行为不变。"
      },
      "limits": {
        "controlled": "model / effort 均为受控值；组件不保存选择状态，选择后只调用对应回调。",
        "trigger": "同时传入 models 与 efforts 时合并成一个触发按钮，节省 toolbar 宽度；只传一组时只显示对应标签。",
        "groups": "每个分组至少需要一个选项；未提供选项的分组不会渲染。",
        "label": "label 必填，用于触发按钮和菜单的无障碍名称；可见文本包含在名称中以满足 label-in-name。"
      },
      "aliases": [
        "model picker",
        "effort selector",
        "model and effort"
      ],
      "replaces": [
        "两个独立的模型 / 强度下拉"
      ],
      "example": "<ModelSelector label=\"Model and effort\" models={[{ id: \"wrenfield-2\", label: \"Wrenfield 2\" }]} model={model} onModelChange={setModel} efforts={[{ id: \"medium\", label: \"Medium\" }]} effort={effort} onEffortChange={setEffort} />",
      "counterExample": "<ModelSelector models={[]} label=\"Model and effort\" />（没有任何选项时无法选择）",
      "tokens": [
        "--surface-default",
        "--surface-muted",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-navigation",
        "--content-tertiary",
        "--accent-text",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--text-body-sm",
        "--text-label-md",
        "--text-caption",
        "--rounded-lg",
        "--rounded-md"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the trigger and menu, e.g. \"Model and effort\". Required."
      },
      {
        "name": "models",
        "type": "readonly ModelOption[]",
        "required": false,
        "description": "Available models shown in the first radio group."
      },
      {
        "name": "model",
        "type": "string",
        "required": false,
        "description": "Selected model id; controlled."
      },
      {
        "name": "onModelChange",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the chosen model id."
      },
      {
        "name": "efforts",
        "type": "readonly EffortOption[]",
        "required": false,
        "description": "Available effort options shown in the second radio group."
      },
      {
        "name": "effort",
        "type": "string",
        "required": false,
        "description": "Selected effort id; controlled."
      },
      {
        "name": "onEffortChange",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the chosen effort id."
      },
      {
        "name": "modelLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Model",
        "description": "Visible group label for models. Defaults to \"Model\"."
      },
      {
        "name": "effortLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Effort",
        "description": "Visible group label for efforts. Defaults to \"Effort\"."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disable the trigger and prevent opening. Defaults to false."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trigger button."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLButtonElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ModelAndEffort",
        "code": "export const ModelAndEffort = () => {\n  const [model, setModel] = useState(\"wrenfield-2\");\n  const [effort, setEffort] = useState(\"medium\");\n  const modelName = MODELS.find((option) => option.id === model)?.label ?? model;\n  const effortName = EFFORTS.find((option) => option.id === effort)?.label ?? effort;\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col items-start gap-2\">\n      <ModelSelector\n        label=\"模型与强度\"\n        modelLabel=\"模型\"\n        effortLabel=\"推理强度\"\n        models={MODELS}\n        model={model}\n        onModelChange={setModel}\n        efforts={EFFORTS}\n        effort={effort}\n        onEffortChange={setEffort}\n      />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        当前：{modelName} · {effortName}\n      </p>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "PermissionMode",
    "slug": "permission-mode",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "Composer 内的权限模式选择器：触发按钮显示当前模式图标与名称，打开 Menu 以胶囊分段单选切换模式，并在下方预览模式说明或禁用原因。",
    "meta": {
      "name": "PermissionMode",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "Composer 内的权限模式选择器：触发按钮显示当前模式图标与名称，打开 Menu 以胶囊分段单选切换模式，并在下方预览模式说明或禁用原因。",
      "whenToUse": "Agent 在命令、文件改动或外部动作前使用不同的审批策略，用户需要在 Composer 工具栏切换权限模式时。",
      "whenNotToUse": [
        {
          "case": "选择模型或推理强度",
          "useInstead": "ModelSelector"
        },
        {
          "case": "一次性的内联允许或拒绝授权",
          "useInstead": "Confirmation"
        },
        {
          "case": "表单页里的独立互斥字段",
          "useInstead": "Select"
        }
      ],
      "variants": {},
      "states": {
        "idle": "空闲：触发按钮显示当前模式图标、名称与展开箭头，aria-label 包含当前模式名。",
        "open": "打开：Menu 顶部显示标题，胶囊分段单选列出模式图标；当前模式带 data-checked 与勾选样式。",
        "preview": "预览：悬停或聚焦模式选项时，底部说明区预览该模式名称与描述，离开后恢复当前模式；说明区预留两行高度。",
        "disabled-option": "禁用的模式仍列在分段中但不可选，说明区显示 disabledReason；键盘左右键跳过禁用项。",
        "disabled": "disabled 或 modes 为空时触发按钮禁用，不打开菜单。",
        "reduced-motion": "菜单开合过渡移除，选择、预览与焦点行为不变。"
      },
      "limits": {
        "label": "label 必填，作为触发按钮、菜单与单选组的无障碍名称；可见文本包含当前模式名。",
        "modes": "modes 按展示顺序传入，至少包含一个选项；未知的 mode 回退到第一个选项显示。",
        "controlled": "mode 为受控值；组件不保存选择，选择后只调用 onModeChange 并关闭菜单。",
        "descriptions": "每个选项的 description 必填，作为无障碍描述与预览文案；disabledReason 替代它显示并禁用该选项。",
        "shape": "触发使用 Button ghost sm 全圆角，模式分段与容器使用全圆角胶囊；不传 rounded-* 覆盖。"
      },
      "aliases": [
        "runtime mode selector",
        "permission selector",
        "approval mode",
        "composer permissions"
      ],
      "replaces": [
        "手写权限模式下拉与分段按钮"
      ],
      "example": "<PermissionMode label=\"Permission mode\" modes={[{ id: \"approval-required\", label: \"Supervised\", description: \"Ask before commands and file changes.\" }]} mode={mode} onModeChange={setMode} />",
      "counterExample": "<PermissionMode label=\"\" modes={[]} mode=\"auto\" onModeChange={setMode} />（label 必填；modes 为空时触发按钮禁用）",
      "tokens": [
        "--surface-default",
        "--surface-muted",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--border-default",
        "--accent-text",
        "--focus-ring",
        "--elevation-overlay-shadow",
        "--rounded-full",
        "--rounded-lg",
        "--text-label-sm",
        "--text-body-sm",
        "--font-sans",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the trigger, menu and radio group. Required."
      },
      {
        "name": "modes",
        "type": "readonly PermissionModeOption[]",
        "required": true,
        "description": "Modes offered in the segmented toggle; at least one option enables the trigger."
      },
      {
        "name": "mode",
        "type": "\"approval-required\" | \"auto-accept-edits\" | \"auto\" | \"full-access\"",
        "required": true,
        "description": "Selected mode id; controlled."
      },
      {
        "name": "onModeChange",
        "type": "(mode: PermissionModeId) => void",
        "required": true,
        "description": "Called with the chosen mode id. The component never stores selection locally."
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "defaultValue": "Permissions",
        "description": "Visible menu heading. Defaults to \"Permissions\"."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disable the trigger and prevent opening the menu. Defaults to false."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trigger button."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLButtonElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ModeSelector",
        "code": "export const ModeSelector = () => {\n  const [mode, setMode] = useState<PermissionModeId>(\"approval-required\");\n  const current = MODES.find((option) => option.id === mode) ?? MODES[0];\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col items-start gap-2\">\n      <PermissionMode\n        label=\"权限模式\"\n        title=\"权限\"\n        modes={MODES}\n        mode={mode}\n        onModeChange={setMode}\n      />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        当前模式：{current?.label}\n      </p>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Plan",
    "slug": "plan",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "有序的计划步骤列表：复用纯文本 Trace 行展示进度摘要；展开后每步使用弱化的状态标记而非绿色完成对勾，不套卡片。",
    "meta": {
      "name": "Plan",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "有序的计划步骤列表：复用纯文本 Trace 行展示进度摘要；展开后每步使用弱化的状态标记而非绿色完成对勾，不套卡片。",
      "whenToUse": "Agent 在动手前或执行中列出分步计划，需要让读者看到每步状态和整体进度摘要时。",
      "whenNotToUse": [
        {
          "case": "展示工具调用及其输入输出证据",
          "useInstead": "ToolTimeline 或 ToolCall"
        },
        {
          "case": "正在思考、还没有正式步骤清单",
          "useInstead": "Reasoning"
        },
        {
          "case": "展示可以真实测量的完成百分比",
          "useInstead": "Progress"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待：摘要行为纯文本，步骤状态标记使用 content.tertiary。",
        "running": "至少一步执行中：摘要行标题带 shimmer，对应步骤显示状态标记与旋转弧。",
        "done": "完成：摘要行保持纯文本，不显示完成对勾；步骤状态标记使用 content.tertiary。",
        "error": "任一步骤失败：摘要行标题使用 error 色，失败步骤显示 error 色与状态标记，失败步骤保留在列表中。",
        "collapsed": "默认展开；可通过摘要行的 disclosure 按钮折叠或由 open 控制。",
        "reduced-motion": "行入场位移、标题 shimmer 与状态弧立即静止，步骤与状态词保持可读。"
      },
      "limits": {
        "order": "列表使用 ol 语义；每步 id 必须唯一，不使用编号圆点底座。",
        "label": "label 必填，成为有序列表的无障碍名称。",
        "summary": "默认摘要文案为英文；需要本地化时传入 summary。",
        "scope": "计划步骤不是工具调用；工具证据交给 ToolTimeline 或 Terminal。"
      },
      "aliases": [
        "plan list",
        "flat plan",
        "task plan",
        "proposed plan"
      ],
      "replaces": [
        "手写计划卡片与步骤状态点"
      ],
      "example": "<Plan label=\"Refactor steps\" items={[{ id: \"read\", title: \"Read the sync hook\", status: \"done\" }, { id: \"edit\", title: \"Add a retry button\", status: \"running\" }]} />",
      "counterExample": "<Plan items={[]} label=\"\" />（label 必填）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-body-sm",
        "--text-label-sm",
        "--text-caption",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function",
        "--motion-spin-duration",
        "--motion-spin-timing-function",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the ordered plan list. Required."
      },
      {
        "name": "heading",
        "type": "string",
        "required": false,
        "defaultValue": "Plan",
        "description": "Visible heading shown in the trace row. Defaults to \"Plan\"."
      },
      {
        "name": "items",
        "type": "PlanStep[]",
        "required": true,
        "description": "Ordered planning steps rendered from top to bottom."
      },
      {
        "name": "summary",
        "type": "string",
        "required": false,
        "description": "Localized progress summary shown in the heading row. Defaults to \"{done} of {total} steps done\"."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Expand the plan on mount when uncontrolled. Defaults to true."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the disclosure requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trace root."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "PlanSteps",
        "code": "export const PlanSteps = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-1\">\n    <Plan\n      label=\"重构步骤\"\n      heading=\"计划\"\n      summary=\"已完成 1/3 步\"\n      items={[\n        { id: \"read\", title: \"读取同步 Hook\", status: \"done\" },\n        {\n          id: \"edit\",\n          title: \"在失败提示条上添加重试按钮\",\n          description: \"复用现有的重试回调。\",\n          status: \"running\",\n        },\n        { id: \"test\", title: \"运行同步测试\", status: \"queued\" },\n      ]}\n    />\n    <Plan\n      label=\"失败的计划\"\n      heading=\"计划\"\n      summary=\"已完成 1/2 步 · 1 步失败\"\n      defaultOpen\n      items={[\n        { id: \"read\", title: \"读取结账配置\", status: \"done\" },\n        { id: \"test\", title: \"运行部署检查\", status: \"error\" },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "PromptInput",
    "slug": "prompt-input",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "Agent 对话的柔和单层输入区：受控自适应多行 textarea、可选的左侧 leading 动作与右侧工具栏、队列中的后续消息、可移除附件 Chip，以及随生成态切换的发送/停止按钮；多行时切换为文字在上、操作在下的堆叠布局，长文本最多显示五行后内部滚动。",
    "meta": {
      "name": "PromptInput",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "Agent 对话的柔和单层输入区：受控自适应多行 textarea、可选的左侧 leading 动作与右侧工具栏、队列中的后续消息、可移除附件 Chip，以及随生成态切换的发送/停止按钮；多行时切换为文字在上、操作在下的堆叠布局，长文本最多显示五行后内部滚动。",
      "whenToUse": "在 agent 对话底部收集多行受控输入，附带可移除附件、排队/插队后续消息与模型等工具控件，并在生成中提供停止动作。",
      "whenNotToUse": [
        {
          "case": "只需要单行输入，没有附件、工具栏或发送状态",
          "useInstead": "Input"
        },
        {
          "case": "需要富文本、行内提及或格式化编辑",
          "useInstead": "应用自己的编辑器"
        },
        {
          "case": "只需要一次性的允许或拒绝确认",
          "useInstead": "Confirmation"
        }
      ],
      "variants": {},
      "states": {
        "idle": "空闲：textarea 可多行输入；内容非空白或存在附件时发送按钮可用，否则禁用且不提交。",
        "generating": "生成中：表单标记 aria-busy，发送按钮切换为停止；提供 onQueueAdd 且草稿非空/有附件时 Enter 调用 onQueueAdd 且不换行、不清空输入；未提供 onQueueAdd 时 Enter 保持原有换行行为且不提交；没有 onStop 时停止按钮禁用。",
        "queue": "排队：queued 在 textarea 上方以带 queueLabel 的列表渲染为紧凑行，显示截断文本与附件标签；提供对应回调时才渲染 Edit、Steer、Remove 动作，Steer 为文字按钮，Edit/Remove 为带 label 的图标按钮，均可用键盘到达。",
        "attachments": "有附件时在 textarea 上方换行渲染可移除 Chip；仅附件也可发送；移除按钮在粗指针下至少 24px。",
        "error": "错误：textarea 标记 aria-invalid 并关联错误文案；外壳边框为 border-error-base；错误以 role=alert 渲染在外壳下方；无默认错误文案。",
        "disabled": "禁用：textarea 与主按钮原生禁用，外壳带 data-disabled 与 opacity-50；工具栏控件由调用方同步禁用。",
        "long-text": "长文本：textarea 随内容即时增长，不做高度动画；按稳定的单行文本列宽判断是否换行（不依赖当前布局宽度），包含换行或超出单行容量时切换为堆叠布局；最多显示 5 行后内部滚动，滚动条细而可见，长串强制折行且不产生横向滚动；滚动离开顶部后 textarea 顶部应用 1.5rem 渐隐遮罩（底部不渐隐），回到顶部时移除。",
        "reduced-motion": "发送与停止图标直接替换，附件入场不做位移或淡入；高度与布局始终即时变化，不参与动画；多行布局切换保留。"
      },
      "limits": {
        "input": "受控原生多行 textarea；空字符串、纯空白且无附件不会提交。",
        "height": "文本区最小高度 40px（粗指针 56px），最大高度为 5 行（calc(5lh + 垂直内边距)，桌面约 136px、粗指针约 152px）；单行且容器宽于 32rem 时 leading、文本与工具栏同行，多行或窄容器中文本独占一行、leading 与工具栏位于下方；多行判定基于稳定的单行文本列宽（容器内容宽度减去 leading、工具栏自然宽度与列间距），不依赖 textarea 当前布局宽度；外壳高度无过渡动画；优先 field-sizing-content，旧浏览器用 scrollHeight 回退；textarea 使用细滚动条与 overscroll-behavior: contain；仅在 scrollTop > 0 时对 textarea 顶部应用 1.5rem 渐隐 mask，底部保持清晰，回到顶部时移除。",
        "keyboard": "Enter 在空闲、非输入法组合、未长按且可发送时提交；生成中且提供 onQueueAdd 时，同样的 Enter 触发排队；Shift+Enter 换行；Cmd/Ctrl+Enter 仅空闲时提交；IME、Enter code 为空的触摸键盘、Alt 与 Escape 均不劫持。",
        "queue": "PromptInput 不拥有队列或草稿状态：onQueueAdd 只通知调用方，value 与 attachments 由调用方清空；onQueueEdit / onQueueSteer / onQueueRemove 以 item.id 回调；队列行不改变发送/停止按钮的可用性。",
        "queue-labels": "queueLabel、steerLabel、editLabel、removeLabel 与 queuedAddLabel 均可本地化；queuedAddLabel 仅在生成中且提供 onQueueAdd 时作为 sr-only 文本经 aria-describedby 关联到 textarea，传空字符串可省略。",
        "send": "发送/停止共用一个 40px filled IconButton，label 随状态在 submitLabel 与 stopLabel 间切换；提交后以 preventScroll 恢复 textarea 焦点。",
        "attachments": "移除按钮的无障碍名称固定为 Remove <label>；仅附件也可发送。",
        "shell": "柔和单层外壳为 rounded-3xl、bg-surface-default、border-border-control、px-3 py-2.5，无阴影；聚焦 textarea 时显示 focus ring，错误时外壳边框改为 border-error-base。外壳是 pointer-events-auto 的交互表面，form 为 pointer-events-none，浮层组合中只有圆角外壳接收指针事件，透明区域不会拦截 transcript。",
        "leading": "leading：可选控件渲染在 input-row 的 leading 区域，宽容器中位于 textarea 左侧并与底部对齐，窄容器中位于文本下方、工具行左侧；适合单一「+」选项菜单这类入口。",
        "toolbar": "toolbar 仅在有传入时渲染于工具行左侧的 min-w-10 me-auto overflow-x-auto 容器：宽容器中与 textarea 同行并贴底，窄容器中位于文本下方、工具行左侧；至少保留一个 40px 控件宽度，之后内容横向滚动；toolbarEnd 在同一行紧邻发送/停止按钮左侧；禁用与溢出由调用方同步处理。发送按钮禁用时使用中性表面，仅在可执行或生成时保留强调色。",
        "hint": "keyboardHint 为本地化文案，经 aria-describedby 关联到 textarea；传空字符串可省略。",
        "error": "错误文案由调用方提供，同时设置 aria-invalid 与 aria-describedby。"
      },
      "aliases": [
        "composer",
        "prompt input",
        "chat input",
        "message composer",
        "multiline composer",
        "queue",
        "steer",
        "queued message"
      ],
      "replaces": [
        "手写自适应 textarea 输入区 + 发送图标按钮",
        "手写附件 chip 移除按钮"
      ],
      "example": "<PromptInput label=\"Message\" value={value} onValueChange={setValue} onSubmit={send} state=\"generating\" onStop={stop} queued={queued} onQueueAdd={queue} onQueueEdit={edit} onQueueSteer={steer} onQueueRemove={remove} toolbar={attach} toolbarEnd={<ModelSelector … />} />",
      "counterExample": "<PromptInput value={value} onValueChange={setValue} onSubmit={send} />（label 必填）",
      "tokens": [
        "--surface-default",
        "--surface-muted",
        "--border-control",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-navigation",
        "--focus-ring",
        "--error-base",
        "--accent-text",
        "--button-primary-bg",
        "--button-primary-fg",
        "--accent-container",
        "--accent-container-foreground",
        "--accent-muted-container",
        "--rounded-3xl",
        "--rounded-full",
        "--text-body-lg",
        "--text-body-md",
        "--text-body-sm",
        "--text-label-sm",
        "--text-caption",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Visible-to-assistive-tech label for the composer. Required."
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Controlled composer text."
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "required": true,
        "description": "Called with the next text on every edit."
      },
      {
        "name": "onSubmit",
        "type": "() => void",
        "required": true,
        "description": "Called when the form submits non-whitespace text or at least one attachment while idle."
      },
      {
        "name": "onStop",
        "type": "(() => void)",
        "required": false,
        "description": "Called when the stop button is pressed while generating."
      },
      {
        "name": "queued",
        "type": "readonly PromptInputQueuedItem[]",
        "required": false,
        "defaultValue": "[]",
        "description": "Controlled follow-up drafts shown as compact rows above the textarea."
      },
      {
        "name": "onQueueAdd",
        "type": "(() => void)",
        "required": false,
        "description": "Called when Enter is pressed while generating with a non-empty draft or an attachment.\nThe component does not clear value or attachments; the caller owns that state."
      },
      {
        "name": "onQueueEdit",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the queued item id when its edit action is pressed."
      },
      {
        "name": "onQueueSteer",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the queued item id when its steer action is pressed."
      },
      {
        "name": "onQueueRemove",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the queued item id when its remove action is pressed."
      },
      {
        "name": "state",
        "type": "undefined | \"idle\" | \"generating\"",
        "required": false,
        "defaultValue": "idle",
        "description": "Composer state; generating swaps send for stop and marks the form busy. Defaults to \"idle\"."
      },
      {
        "name": "attachments",
        "type": "PromptInputAttachment[]",
        "required": false,
        "defaultValue": "[]",
        "description": "Removable attachments shown as Chips above the textarea."
      },
      {
        "name": "onRemoveAttachment",
        "type": "((id: string) => void)",
        "required": false,
        "description": "Called with the attachment id when its remove button is pressed."
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "defaultValue": "Ask a question or make a change",
        "description": "Textarea placeholder text. Defaults to \"Ask a question or make a change\"."
      },
      {
        "name": "submitLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Send",
        "description": "Accessible label of the send button. Defaults to \"Send\"."
      },
      {
        "name": "stopLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Stop generating",
        "description": "Accessible label of the stop button. Defaults to \"Stop generating\"."
      },
      {
        "name": "keyboardHint",
        "type": "string",
        "required": false,
        "defaultValue": "Press Enter to send, Shift+Enter for a new line.",
        "description": "Localized keyboard hint wired to the textarea with aria-describedby. Pass \"\" to omit it."
      },
      {
        "name": "leading",
        "type": "ReactNode",
        "required": false,
        "description": "Leading controls rendered before the textarea in the input row, e.g. an options menu."
      },
      {
        "name": "toolbar",
        "type": "ReactNode",
        "required": false,
        "description": "Toolbar controls rendered in the flexible footer area before the primary action."
      },
      {
        "name": "toolbarEnd",
        "type": "ReactNode",
        "required": false,
        "description": "Toolbar controls rendered to the right of `toolbar`, immediately before send or stop."
      },
      {
        "name": "queueLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Queued messages",
        "description": "Accessible name of the queued items list. Defaults to \"Queued messages\"."
      },
      {
        "name": "steerLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Steer",
        "description": "Visible label of the steer action on a queued row. Defaults to \"Steer\"."
      },
      {
        "name": "editLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Edit queued message",
        "description": "Accessible name of the edit action on a queued row. Defaults to \"Edit queued message\"."
      },
      {
        "name": "removeLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Remove queued message",
        "description": "Accessible name of the remove action on a queued row. Defaults to \"Remove queued message\"."
      },
      {
        "name": "queuedAddLabel",
        "type": "string",
        "required": false,
        "defaultValue": "Press Enter to queue the next message while generating.",
        "description": "Screen-reader hint wired to the textarea while Enter queues. Pass \"\" to omit it."
      },
      {
        "name": "error",
        "type": "string",
        "required": false,
        "description": "Validation message rendered below the shell with role=\"alert\"; marks the textarea invalid."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disables the textarea and primary action, marks the shell disabled and fades it."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the form."
      }
    ],
    "demos": [
      {
        "name": "Composer",
        "code": "export const Composer = () => {\n  const [value, setValue] = useState(\"\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([\n    { id: \"brief\", label: \"brief.pdf\" },\n  ]);\n  const [sent, setSent] = useState<string | null>(null);\n\n  return (\n    <div className=\"flex w-full max-w-2xl flex-col gap-2\">\n      <PromptInput\n        label=\"消息\"\n        keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setSent(value.trim() || \"仅附件\");\n          setValue(\"\");\n          setAttachments([]);\n        }}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {sent ? `已发送：${sent}` : \"仅附件也可以发送。\"}\n      </Text>\n    </div>\n  );\n};"
      },
      {
        "name": "ComposerGenerating",
        "code": "export const ComposerGenerating = () => {\n  const [value, setValue] = useState(\"总结电池研究\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([\n    { id: \"brief\", label: \"brief.pdf\" },\n  ]);\n  const [generating, setGenerating] = useState(true);\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"消息\"\n        keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => setGenerating(true)}\n        onStop={() => setGenerating(false)}\n        state={generating ? \"generating\" : \"idle\"}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n        {generating ? \"生成中：按停止回到空闲。\" : \"已停止：发送按钮已恢复。\"}\n      </Text>\n    </div>\n  );\n};"
      },
      {
        "name": "ComposerToolbar",
        "code": "export const ComposerToolbar = () => {\n  const [value, setValue] = useState(\"\");\n  const [model, setModel] = useState(MODELS[0]);\n  const [effort, setEffort] = useState(\"medium\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);\n  const [sent, setSent] = useState<string | null>(null);\n  const effortLabel = EFFORTS.find((item) => item.id === effort)?.zh ?? effort;\n\n  const attach = () => {\n    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));\n    if (next) setAttachments((current) => [...current, next]);\n  };\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"消息\"\n        placeholder=\"输入问题或描述修改…\"\n        submitLabel=\"发送\"\n        stopLabel=\"停止生成\"\n        keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setSent(`${value.trim() || \"仅附件\"}（${model} · ${effortLabel}）`);\n          setValue(\"\");\n          setAttachments([]);\n        }}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n        toolbar={\n          <Tooltip>\n            <TooltipTrigger\n              disabled={attachments.length >= FILES.length}\n              render={\n                <IconButton\n                  label=\"添加附件\"\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  onClick={attach}\n                  disabled={attachments.length >= FILES.length}\n                />\n              }\n            >\n              <PaperclipIcon />\n            </TooltipTrigger>\n            <TooltipContent>添加附件</TooltipContent>\n          </Tooltip>\n        }\n        toolbarEnd={\n          <>\n            <Menu>\n              <MenuTrigger\n                render={\n                  <Button\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  />\n                }\n              >\n                {`模型：${model} · 强度：${effortLabel}`}\n              </MenuTrigger>\n              <MenuContent aria-label=\"模型与强度\">\n                <MenuGroup>\n                  <MenuGroupLabel>模型</MenuGroupLabel>\n                  {MODELS.map((item) => (\n                    <MenuItem key={item} onClick={() => setModel(item)}>\n                      {item}\n                    </MenuItem>\n                  ))}\n                </MenuGroup>\n                <MenuSeparator />\n                <MenuGroup>\n                  <MenuGroupLabel>推理强度</MenuGroupLabel>\n                  {EFFORTS.map((item) => (\n                    <MenuItem key={item.id} onClick={() => setEffort(item.id)}>\n                      {item.zh}\n                    </MenuItem>\n                  ))}\n                </MenuGroup>\n              </MenuContent>\n            </Menu>\n          </>\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {sent ? `已发送：${sent}` : \"附件位于左侧 toolbar，模型控件位于发送按钮前。\"}\n      </Text>\n    </div>\n  );\n};"
      },
      {
        "name": "ComposerQueue",
        "code": "export const ComposerQueue = () => {\n  const [value, setValue] = useState(\"\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);\n  const [generating, setGenerating] = useState(true);\n  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([\n    {\n      id: \"queued-brief\",\n      text: \"对照发布简报核对电池续航说法\",\n      attachments: [{ id: \"brief\", label: \"brief.pdf\" }],\n    },\n  ]);\n  const [status, setStatus] = useState<string | null>(null);\n  const nextId = useRef(1);\n\n  const attach = () => {\n    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));\n    if (next) setAttachments((current) => [...current, next]);\n  };\n\n  const queue = () => {\n    const text = value.trim();\n    if (!text && attachments.length === 0) return;\n    const item: PromptInputQueuedItem = {\n      id: `queued-${nextId.current++}`,\n      text,\n      attachments: attachments.length > 0 ? attachments : undefined,\n    };\n    setQueued((current) => [...current, item]);\n    setValue(\"\");\n    setAttachments([]);\n    setStatus(`已排队：${text || \"仅附件\"}`);\n  };\n\n  const edit = (id: string) => {\n    const item = queued.find((entry) => entry.id === id);\n    if (!item) return;\n    setValue(item.text);\n    setAttachments(item.attachments ?? []);\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(`正在编辑：${item.text || \"仅附件\"}`);\n  };\n\n  const steer = (id: string) => {\n    const item = queued.find((entry) => entry.id === id);\n    if (!item) return;\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(`已插队：${item.text || \"仅附件\"}`);\n  };\n\n  const remove = (id: string) => {\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(\"已移除排队消息。\");\n  };\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"消息\"\n        placeholder=\"生成中继续输入要排队的追问…\"\n        submitLabel=\"发送\"\n        stopLabel=\"停止生成\"\n        keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setStatus(`已发送：${value.trim() || \"仅附件\"}`);\n          setValue(\"\");\n          setAttachments([]);\n          setGenerating(true);\n        }}\n        onStop={() => {\n          setGenerating(false);\n          setStatus(\"已停止生成。\");\n        }}\n        state={generating ? \"generating\" : \"idle\"}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n        queued={queued}\n        onQueueAdd={queue}\n        onQueueEdit={edit}\n        onQueueSteer={steer}\n        onQueueRemove={remove}\n        queueLabel=\"待发送消息\"\n        steerLabel=\"插队\"\n        editLabel=\"编辑排队消息\"\n        removeLabel=\"移除排队消息\"\n        queuedAddLabel=\"生成中按 Enter 将下一条消息加入队列。\"\n        toolbar={\n          <Tooltip>\n            <TooltipTrigger\n              disabled={attachments.length >= FILES.length}\n              render={\n                <IconButton\n                  label=\"添加附件\"\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  onClick={attach}\n                  disabled={attachments.length >= FILES.length}\n                />\n              }\n            >\n              <PaperclipIcon />\n            </TooltipTrigger>\n            <TooltipContent>添加附件</TooltipContent>\n          </Tooltip>\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {status ??\n          (generating\n            ? \"输入追问并按 Enter，可在生成中将它加入队列。\"\n            : \"已停止：发送按钮已恢复。\")}\n      </Text>\n    </div>\n  );\n};"
      },
      {
        "name": "ComposerError",
        "code": "export const ComposerError = () => {\n  const [value, setValue] = useState(\"总结发布说明\");\n  const [error, setError] = useState<string | undefined>(\"消息发送失败，请重试。\");\n\n  return (\n    <div className=\"w-full max-w-md\">\n      <PromptInput\n        label=\"消息\"\n        keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n        value={value}\n        onValueChange={(next) => {\n          setValue(next);\n          setError(undefined);\n        }}\n        onSubmit={() => setError(\"消息发送失败，请重试。\")}\n        error={error}\n      />\n    </div>\n  );\n};"
      },
      {
        "name": "ComposerDisabled",
        "code": "export const ComposerDisabled = () => (\n  <div className=\"w-full max-w-md\">\n    <PromptInput\n      label=\"消息\"\n      keyboardHint=\"按 Enter 发送，Shift+Enter 换行。\"\n      value=\"总结发布说明\"\n      onValueChange={() => {}}\n      onSubmit={() => {}}\n      disabled\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Questionnaire",
    "slug": "questionnaire",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "Agent 对话中的提问卡片：逐题呈现单选、多选与自由输入，带进度、跳过、收起和显式提交。",
    "meta": {
      "name": "Questionnaire",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "Agent 对话中的提问卡片：逐题呈现单选、多选与自由输入，带进度、跳过、收起和显式提交。",
      "whenToUse": "Agent 需要用户确认方向、偏好或补充信息，并希望把答案作为一次批量回复提交时。",
      "whenNotToUse": [
        {
          "case": "只需要一次性的允许或拒绝确认",
          "useInstead": "Confirmation"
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
      "example": "<Questionnaire label=\"Agent question\" questions={questions} onSubmit={handleAnswers} />",
      "counterExample": "<Questionnaire questions={questions} />（label 必填；表单没有无障碍名称）",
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
        "--text-headline-sm",
        "--text-body-md",
        "--text-body-sm",
        "--text-label-md",
        "--text-label-sm",
        "--text-caption",
        "--text-code",
        "--font-mono",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "questions",
        "type": "QuestionnaireItem[]",
        "required": true,
        "description": "Questions to ask, in order."
      },
      {
        "name": "onSubmit",
        "type": "(answers: QuestionnaireAnswer[]) => void",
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
        "code": "export const SingleChoice = () => {\n  const [answers, setAnswers] = useState<QuestionnaireAnswer[] | null>(null);\n  const [dismissed, setDismissed] = useState(false);\n\n  if (dismissed) {\n    return (\n      <Card className=\"flex w-full max-w-md flex-col items-start gap-3 p-4\">\n        <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n          Question dismissed. The agent keeps going without an answer.\n        </Text>\n        <Button variant=\"outlined\" size=\"sm\" onClick={() => setDismissed(false)}>\n          Ask again\n        </Button>\n      </Card>\n    );\n  }\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <Questionnaire\n      label=\"Battery angle question\"\n      questions={ANGLE_QUESTIONS}\n      onSubmit={setAnswers}\n      onDismiss={() => setDismissed(true)}\n    />\n  );\n};\n\nconst CAMPAIGN_QUESTIONS: QuestionnaireItem[] = [\n  {\n    id: \"channel\",\n    header: \"Channel\",\n    question: \"Which channel should lead the campaign?\",\n    options: [\n      {\n        label: \"Newsletter\",\n        description: \"Warmer audience; the fastest way to test an angle.\",\n        recommended: true,\n      },\n      {\n        label: \"YouTube\",\n        description: \"Higher reach, slower to produce.\",\n      },\n      {\n        label: \"Instagram\",\n        description: \"Visual proof needs photos from real riders.\",\n      },\n    ],\n    customPlaceholder: \"Other channel…\",\n  },\n  {\n    id: \"topics\",\n    header: \"Topics\",\n    question: \"Which topics should the drafts cover?\",\n    detail: \"Select all that apply, or add a topic of your own.\",\n    multiSelect: true,\n    options: [\n      {\n        label: \"Battery life in cold weather\",\n        description: \"Mechanism, data, and a short buying checklist.\",\n      },\n      { label: \"Charging habits\", description: \"When and how often to top up.\" },\n      { label: \"Repair costs\", description: \"What parts fail and what they cost.\" },\n    ],\n    customPlaceholder: \"Other topic…\",\n  },\n];"
      },
      {
        "name": "MultipleQuestions",
        "code": "export const MultipleQuestions = () => {\n  const [answers, setAnswers] = useState<QuestionnaireAnswer[] | null>(null);\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <Questionnaire\n      label=\"Campaign questions\"\n      questions={CAMPAIGN_QUESTIONS}\n      onSubmit={setAnswers}\n    />\n  );\n};\n\nconst BRIEF_QUESTIONS: QuestionnaireItem[] = [\n  {\n    id: \"next\",\n    header: \"Follow-up\",\n    question: \"What should I prioritize in the next pass?\",\n    detail: \"Add any constraints, people, or sources I should keep in mind.\",\n    customPlaceholder: \"e.g. Focus on European commuters\",\n  },\n];"
      },
      {
        "name": "FreeText",
        "code": "export const FreeText = () => {\n  const [answers, setAnswers] = useState<QuestionnaireAnswer[] | null>(null);\n\n  if (answers) {\n    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;\n  }\n\n  return (\n    <Questionnaire\n      label=\"Research brief question\"\n      questions={BRIEF_QUESTIONS}\n      onSubmit={setAnswers}\n    />\n  );\n};"
      },
      {
        "name": "QuestionPromptDemo",
        "code": "export const QuestionPromptDemo = () => {\n  const questions: QuestionnaireItem[] = [\n    {\n      id: \"direction\",\n      header: \"Direction\",\n      question: \"Which direction should the launch post lead with?\",\n      detail: \"I compared the top cited videos with the questions buyers ask.\",\n      options: [\n        {\n          label: \"Battery life in cold weather\",\n          description: \"About 40% of buyer questions; every source agrees on the mechanism.\",\n          recommended: true,\n        },\n        {\n          label: \"Charging speed and habits\",\n          description: \"High search volume, but the evidence is thinner.\",\n        },\n        {\n          label: \"Repair cost and longevity\",\n          description: \"A smaller audience that stays loyal.\",\n        },\n      ],\n      customPlaceholder: \"Other direction…\",\n    },\n    {\n      id: \"proof\",\n      header: \"Proof\",\n      question: \"Which proof points should the post include?\",\n      detail: \"Select all that apply, or add one of your own.\",\n      multiSelect: true,\n      options: [\n        { label: \"Cold-weather range test\", description: \"One chart with the measured drop.\" },\n        { label: \"Buyer checklist\", description: \"Five questions to ask before buying.\" },\n        { label: \"Charging habits\", description: \"When and how often to top up.\" },\n      ],\n      customPlaceholder: \"Other proof point…\",\n    },\n  ];\n  const [answers, setAnswers] = useState<QuestionnaireAnswer[] | null>(null);\n\n  const formatAnswer = (answer: QuestionnaireAnswer) => {\n    if (answer.skipped) return \"Skipped\";\n    const parts = [...answer.selected, ...(answer.custom ? [`Other: ${answer.custom}`] : [])];\n    return parts.length > 0 ? parts.join(\", \") : \"No answer\";\n  };\n\n  if (answers) {\n    return (\n      <Card className=\"flex w-full max-w-md flex-col gap-3 p-4\">\n        <div className=\"flex flex-col gap-0.5\">\n          <Text as=\"p\" size=\"label-md\">\n            Answers sent\n          </Text>\n          <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n            The agent receives one batch with both questions.\n          </Text>\n        </div>\n        <ul className=\"flex flex-col gap-1.5\">\n          {answers.map((answer) => (\n            <li key={answer.id} className=\"flex gap-2 text-body-sm\">\n              <span className=\"w-16 shrink-0 font-mono text-caption text-content-secondary\">\n                {answer.id}\n              </span>\n              <span className=\"min-w-0 text-content-primary\">{formatAnswer(answer)}</span>\n            </li>\n          ))}\n        </ul>\n        <Button\n          variant=\"outlined\"\n          size=\"sm\"\n          className=\"self-start\"\n          onClick={() => setAnswers(null)}\n        >\n          Ask again\n        </Button>\n      </Card>\n    );\n  }\n\n  return (\n    <Questionnaire label=\"Launch post questions\" questions={questions} onSubmit={setAnswers} />\n  );\n};"
      }
    ]
  },
  {
    "name": "Reasoning",
    "slug": "reasoning",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "模型思考时展示的可折叠推理行：默认纯文本「思考」标题 + 可选首行预览 + chevron；展开后显示无编号圆点的有序步骤或自由文本，运行中标题 shimmer、流式光标。",
    "meta": {
      "name": "Reasoning",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "模型思考时展示的可折叠推理行：默认纯文本「思考」标题 + 可选首行预览 + chevron；展开后显示无编号圆点的有序步骤或自由文本，运行中标题 shimmer、流式光标。",
      "whenToUse": "模型还在推理、回答尚未开始时，把思考步骤或推理文本收成带首行预览的一段，并在外部 WorkLog 或标题中表达时长；展开后查看完整推理。",
      "whenNotToUse": [
        {
          "case": "执行工具或命令的进度与输出",
          "useInstead": "ToolTimeline 或 Terminal"
        },
        {
          "case": "只等待一句话状态、没有可展开内容",
          "useInstead": "StatusIndicator"
        },
        {
          "case": "正式的步骤清单与进度摘要",
          "useInstead": "Plan"
        }
      ],
      "variants": {},
      "states": {
        "thinking": "思考中：Trace 标题走 shimmer，不渲染默认状态图标；显式 streaming 时末尾显示流式光标。",
        "done": "已完成：标题保持次要色，不渲染对勾；可由外部 WorkLog 或标题给出完成时长。",
        "error": "失败：标题使用 error-base，推理内容保留。",
        "collapsed": "折叠：只显示标题、可选 preview（圆点分隔的次要摘要）与 chevron，不渲染面板内容。",
        "streaming": "streaming 显式控制末尾光标；缺省时仅在 thinking 状态显示。",
        "reduced-motion": "步骤入场位移、标题 shimmer 与光标闪烁全部静止，内容与状态词保持可读。"
      },
      "limits": {
        "steps": "步骤按顺序渲染为 ol 并保留 list 语义；不绘制编号圆点或嵌套卡片，每步 id 必须唯一。",
        "streaming": "光标只挂在最后一步或自由文本末尾；只做流式指示，不做计时。",
        "preview": "preview 为可选首行/当前推理摘要，折叠态显示在标题后并以圆点分隔；完整文本仍放在 steps 或 children 中。",
        "body": "需要可展开内容；steps 与 children 都没有时不渲染面板。"
      },
      "aliases": [
        "chain of thought",
        "flat reasoning",
        "thinking disclosure"
      ],
      "replaces": [
        "手写 details/summary 思考卡片"
      ],
      "example": "<Reasoning title=\"思考\" preview=\"先确认分页与错误码约定\" status=\"thinking\" steps={[{ id: \"hook\", text: \"Reuse the retry callback.\" }]} />",
      "counterExample": "<Reasoning title=\"Thinking\" status=\"thinking\" defaultOpen />（没有 steps 或 children，没有可展开内容）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-body-md",
        "--text-body-sm",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function",
        "--motion-caret-blink-duration",
        "--motion-caret-blink-timing-function",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Visible heading describing the reasoning state, e.g. \"Thinking\" or \"Thought for 4 seconds\". Required."
      },
      {
        "name": "status",
        "type": "undefined | \"thinking\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "thinking",
        "description": "Reasoning status: thinking shimmers the title; done and error stop it. Defaults to \"thinking\"."
      },
      {
        "name": "preview",
        "type": "string",
        "required": false,
        "description": "Optional one-line preview shown after the title, e.g. the first sentence or latest thought."
      },
      {
        "name": "steps",
        "type": "ReasoningStep[]",
        "required": false,
        "description": "Ordered reasoning steps rendered in the collapsible panel."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": false,
        "description": "Free-form reasoning copy rendered when steps are omitted."
      },
      {
        "name": "streaming",
        "type": "boolean",
        "required": false,
        "description": "Show the streaming caret at the end of the copy. Defaults to true while thinking."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the disclosure requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trace root."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ReasoningSteps",
        "code": "export const ReasoningSteps = () => {\n  const [open, setOpen] = useState(true);\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-1\">\n      <Reasoning\n        title=\"正在思考修复方案\"\n        status=\"thinking\"\n        preview={\"识别失败提示条的同步状态。\"}\n        open={open}\n        onOpenChange={setOpen}\n        steps={[\n          { id: \"hook\", text: \"失败提示条已经拿到同步失败状态。\" },\n          { id: \"retry\", text: \"Hook 已经暴露重试回调，可以直接复用。\" },\n        ]}\n      />\n      <Reasoning\n        title={\"已思考 3\\u00a0秒\"}\n        status=\"done\"\n        preview={\"复用现有的重试回调。\"}\n        defaultOpen\n        steps={[\n          { id: \"reuse\", text: \"复用现有的重试回调，不新增请求状态。\" },\n          { id: \"test\", text: \"补一条点击路径测试。\" },\n        ]}\n      />\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Sources",
    "slug": "sources",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "折叠为单条纯文本 Trace 行的引用来源：默认收起，展开后按引用顺序列出可键盘触达的标题与域名链接；不加默认地球图标或编号圆底。",
    "meta": {
      "name": "Sources",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "折叠为单条纯文本 Trace 行的引用来源：默认收起，展开后按引用顺序列出可键盘触达的标题与域名链接；不加默认地球图标或编号圆底。",
      "whenToUse": "回答中引用了来源后，在正文下方以“Used N sources”或自定义标题收成一行，需要时再展开逐条打开。",
      "whenNotToUse": [
        {
          "case": "只在正文里标注单条引用，不需要独立列表",
          "useInstead": "InlineCitation"
        },
        {
          "case": "需要多条摘要卡片的复杂预览",
          "useInstead": "HoverCard"
        },
        {
          "case": "只是普通的标签或计数",
          "useInstead": "Badge"
        }
      ],
      "variants": {},
      "states": {
        "collapsed": "默认折叠：单行显示 heading（缺省为 Used N sources）、可选数量摘要与 chevron，不带前置图标。",
        "expanded": "展开后按引用顺序显示有序来源行：裸序号、标题链接与域名。",
        "empty": "items 为空时不渲染任何内容。",
        "controlled": "可通过 defaultOpen 非受控展开，或通过 open / onOpenChange 受控展开。",
        "reduced-motion": "行悬停颜色变化保留，面板位移与淡入立即完成，chevron 不旋转。"
      },
      "limits": {
        "label": "label 必填，成为展开后有序列表的无障碍名称；heading 可选，作为折叠行标题。",
        "summary": "summary 可本地化自定义标题后的行内摘要；缺省显示 N source(s)。",
        "order": "按引用顺序排列，列表使用 ol 语义；裸序号 aria-hidden，不重复播报。",
        "href": "href 由调用方提供并直接渲染为同标签页链接，不强制 target=_blank，也不附加新标签页提示。",
        "trailing": "没有关闭动作；折叠由 Trace 的 disclosure 按钮承担，空列表直接不渲染。"
      },
      "aliases": [
        "source list",
        "collapsed sources",
        "cited sources",
        "references"
      ],
      "replaces": [
        "手写脚注卡片与编号圆点列表"
      ],
      "example": "<Sources heading=\"Sources\" summary=\"2 sources\" label=\"Cited sources\" items={[{ id: \"wrenfield\", title: \"Battery guide\", domain: \"wrenfield.com\", href: \"https://wrenfield.com/battery-guide\" }]} />",
      "counterExample": "<Sources items={[]} label=\"\" />（label 必填；空列表不渲染）",
      "tokens": [
        "--border-strong",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--accent-text",
        "--font-mono",
        "--focus-ring",
        "--rounded-md",
        "--rounded-sm",
        "--text-label-md",
        "--text-caption",
        "--text-body-md",
        "--text-body-sm",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the ordered source list. Required."
      },
      {
        "name": "heading",
        "type": "string",
        "required": false,
        "description": "Visible heading for the collapsible Trace line. Defaults to \"Used N sources\"."
      },
      {
        "name": "summary",
        "type": "string",
        "required": false,
        "description": "Visible count label shown beside a custom heading. Defaults to \"N source(s)\"."
      },
      {
        "name": "items",
        "type": "SourceItem[]",
        "required": true,
        "description": "Cited sources in citation order; the rendered list is empty when items is empty."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled. Defaults to false."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the Trace trigger requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the Sources wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "CitedSources",
        "code": "export const CitedSources = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-4\">\n    <p className=\"text-body-md text-content-primary\">\n      寒冷天气续航{\" \"}\n      <InlineCitation\n        label=\"来源 1：wrenfield.com\"\n        domain=\"wrenfield.com\"\n        title=\"电动自行车电池寿命与健康\"\n      >\n        1\n      </InlineCitation>{\" \"}\n      是最有说服力的角度；\n      <InlineCitation\n        label=\"来源 2：ebike-review.com\"\n        domain=\"ebike-review.com\"\n        title=\"寒冷天气续航实测\"\n      >\n        2\n      </InlineCitation>{\" \"}\n      覆盖冬季续航。\n    </p>\n    <Sources\n      heading=\"来源\"\n      label=\"引用来源\"\n      items={[\n        {\n          id: \"wrenfield\",\n          title: \"电动自行车电池寿命与健康：2026 买家指南\",\n          domain: \"wrenfield.com\",\n          href: \"https://wrenfield.com/battery-guide\",\n        },\n        {\n          id: \"review\",\n          title: \"寒冷天气续航实测\",\n          domain: \"ebike-review.com\",\n          href: \"https://ebike-review.com/cold-weather-range\",\n        },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "StackTrace",
    "slug": "stack-trace",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "可折叠的错误行与有序堆栈帧：复用 Trace 扁平错误行、error 色调与展开动效，每帧以裸序号加等宽函数名、文件与行列号展示。",
    "meta": {
      "name": "StackTrace",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "可折叠的错误行与有序堆栈帧：复用 Trace 扁平错误行、error 色调与展开动效，每帧以裸序号加等宽函数名、文件与行列号展示。",
      "whenToUse": "工具或测试抛出异常时，在对话里保留错误摘要和可展开的调用栈帧，让读者定位失败位置而不用翻终端输出。",
      "whenNotToUse": [
        {
          "case": "展示命令输出或日志而不是调用栈",
          "useInstead": "Terminal"
        },
        {
          "case": "列出多个测试的通过 / 失败结果",
          "useInstead": "TestResults"
        },
        {
          "case": "只是一句普通错误提示",
          "useInstead": "Field"
        }
      ],
      "variants": {},
      "states": {
        "expanded": "默认展开：头部显示 error 色错误摘要与帧数，下方按调用顺序列出帧，序号 aria-hidden。",
        "collapsed": "折叠后只显示错误行与帧数；触发按钮保留 error 状态词。",
        "controlled": "支持 defaultOpen 或 open / onOpenChange 受控展开。",
        "action": "action 渲染在触发按钮之外，例如复制堆栈按钮，不进入触发按钮的无障碍名称。",
        "reduced-motion": "chevron 旋转与面板淡入位移立即完成，错误摘要与帧仍可读。"
      },
      "limits": {
        "label": "label 必填，成为堆栈组的无障碍名称。",
        "error": "error 必填，显示为错误行标题；过长时单行省略，完整文本仍在 DOM 中。",
        "frames": "frames 按调用顺序传入；组件不做异常解析或行号计算。",
        "row": "行使用等宽 text-caption；序号和分隔符之外不添加圆点或卡片嵌套。"
      },
      "aliases": [
        "stack trace",
        "error frames",
        "call stack"
      ],
      "replaces": [
        "手写红字堆栈输出"
      ],
      "example": "<StackTrace label=\"Stack trace for sync\" error=\"TypeError: Cannot read properties of undefined (reading 'sync')\" frames={[{ function: \"retrySync\", file: \"src/lib/sync.ts\", line: 42, column: 18 }, { function: \"runSync\", file: \"src/app.ts\", line: 12 }]} />",
      "counterExample": "<StackTrace label=\"\" error=\"Failed\" frames={[]} />（label 必填）",
      "tokens": [
        "--surface-muted",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--font-mono",
        "--text-caption",
        "--text-label-sm",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the stack trace group. Required."
      },
      {
        "name": "error",
        "type": "string",
        "required": true,
        "description": "Error headline shown in the error-colored Trace row. Required."
      },
      {
        "name": "frames",
        "type": "StackFrame[]",
        "required": true,
        "description": "Stack frames in call order, top frame first."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing row metadata; defaults to the frame count."
      },
      {
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing action rendered outside the disclosure trigger."
      },
      {
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Wrap the row in a disclosure trigger. Defaults to true."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Start expanded when uncontrolled. Defaults to true."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the disclosure requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ErrorFrames",
        "code": "export const ErrorFrames = () => (\n  <div className=\"w-full max-w-lg\">\n    <StackTrace\n      label=\"同步调用的堆栈\"\n      error=\"TypeError: 无法读取 undefined 的 sync 属性\"\n      frames={FRAMES}\n      meta=\"3 帧\"\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "StatusIndicator",
    "slug": "status-indicator",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "状态词加上适合等待时长的循环：三点、扫光、计时器或阶段名交叉淡化；状态词必填。",
    "meta": {
      "name": "StatusIndicator",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "状态词加上适合等待时长的循环：三点、扫光、计时器或阶段名交叉淡化；状态词必填。",
      "whenToUse": "模型正在思考或工具正在执行、完成度不可测量时，用一句具体状态词说明在做什么。",
      "whenNotToUse": [
        {
          "case": "进度可以真实测量",
          "useInstead": "Progress"
        },
        {
          "case": "结构已知的内容占位",
          "useInstead": "Skeleton"
        },
        {
          "case": "需要展示多步工具调用",
          "useInstead": "ToolTimeline"
        }
      ],
      "variants": {
        "dots": "三点依次上浮，适合短等待。",
        "shimmer": "状态词上有窄幅扫光，适合 Thinking 这类短状态。",
        "ticker": "带计时数字的状态词，tabular-nums 保持宽度稳定。",
        "phase": "阶段名切换时旧词用 swap-out 淡出、新词用 swap-in 淡入。"
      },
      "states": {
        "thinking": "思考中：循环播放，aria-live=off 避免反复播报。",
        "working": "执行中：循环播放。",
        "done": "完成：停止循环，圆点用 success 色，aria-live=polite。",
        "error": "失败：停止循环，圆点用 error 色，aria-live=polite。",
        "reduced-motion": "所有循环停止并移除动画，状态词保持可见。"
      },
      "limits": {
        "label": "label 必填；循环不能脱离状态词单独使用。",
        "phase": "phase 变体用旧词宽度做定位，标签应保持短句；reduced motion 下直接替换。",
        "durations": "不能传入任意时长；节奏只来自 motion token。",
        "shimmer": "shimmer 变体的底色用 content.secondary 混透明（不用 content.tertiary），在 surface.muted 上保持至少 4.5:1；reduced motion 与 forced colors 下文字静止可读。"
      },
      "aliases": [
        "status label",
        "typing dots",
        "shimmer label",
        "phase label",
        "status ticker"
      ],
      "replaces": [
        "无限旋转 spinner"
      ],
      "example": "<StatusIndicator variant=\"shimmer\" label=\"Thinking about your request…\" state=\"thinking\" />",
      "counterExample": "<StatusIndicator variant=\"dots\" label=\"\" />（label 必填）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--surface-default",
        "--success-base",
        "--error-base",
        "--motion-typing-dots-duration",
        "--motion-typing-dots-delay",
        "--motion-typing-dots-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function",
        "--motion-swap-out-duration",
        "--motion-swap-out-timing-function",
        "--motion-swap-in-duration",
        "--motion-swap-in-timing-function"
      ]
    },
    "props": [
      {
        "name": "variant",
        "type": "\"dots\" | \"shimmer\" | \"ticker\" | \"phase\"",
        "required": true,
        "description": "Waiting indicator style: dots, shimmer, ticker or phase."
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "The status word. Required: a loop alone is not a status."
      },
      {
        "name": "state",
        "type": "undefined | \"thinking\" | \"working\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "thinking",
        "description": "Lifecycle state that decides looping and tone. Defaults to \"thinking\"."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the status row."
      }
    ],
    "demos": [
      {
        "name": "Status",
        "code": "export const Status = () => (\n  <DemoPlayback>\n    <div className=\"flex flex-col gap-3\">\n      <StatusIndicator variant=\"dots\" label=\"Assistant is thinking\" />\n      <StatusIndicator variant=\"shimmer\" label=\"Thinking about your request…\" />\n      <StatusIndicator variant=\"ticker\" label=\"Working 3s\" state=\"working\" />\n      <StatusIndicator variant=\"phase\" label=\"Reading 3 sources\" state=\"working\" />\n      <StatusIndicator variant=\"ticker\" label=\"Worked for 12s\" state=\"done\" />\n      <StatusIndicator variant=\"phase\" label=\"The request failed\" state=\"error\" />\n    </div>\n  </DemoPlayback>\n);"
      }
    ]
  },
  {
    "name": "StreamingText",
    "slug": "streaming-text",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "五种流式文本呈现：新块淡入、末尾方块光标、逐字打字机、逐词模糊浮现与已提交的 markdown 片段。",
    "meta": {
      "name": "StreamingText",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "五种流式文本呈现：新块淡入、末尾方块光标、逐字打字机、逐词模糊浮现与已提交的 markdown 片段。",
      "whenToUse": "回答正在流式到达时，用与出现方式匹配的变体把 token 变成可读的文本。",
      "whenNotToUse": [
        {
          "case": "完成后的静态正文",
          "useInstead": "Text"
        },
        {
          "case": "只需要说明正在思考，还没有文本",
          "useInstead": "StatusIndicator"
        },
        {
          "case": "需要把回答拆成多条消息",
          "useInstead": "Message + MessageScroller"
        },
        {
          "case": "带 markdown 结构的长回答",
          "useInstead": "Markdown"
        }
      ],
      "variants": {
        "fade": "已提交的 markdown 块按 stream-in token 淡入；块内继续增长的文字不重播动画。",
        "caret": "流式文本末尾的方块光标，streaming=false 时移除。",
        "typewriter": "短句按 45ms 或 motion.typewriter token 逐字显示，节奏在播放中可暂停。",
        "blur-in": "纯文本按词或 CJK 字素分段；只有新到达的单元按 blur-in token 从透明模糊浮现到清晰，旧单元保持稳定不重播。",
        "markdown": "已提交片段；emphasis 片段闪一次 markdown-flash。"
      },
      "states": {
        "typewriter-playing": "playing=false 时暂停逐字计时，保留已经显示的字符。",
        "typewriter-complete": "整段文本显示后触发一次 onComplete。",
        "streaming": "caret 变体在 streaming=true 时显示光标；blur-in 只给新到达的单元加模糊浮现，不显示末尾光标。",
        "reduced-motion": "模糊浮现、淡入与闪烁移除，文字立即满不透明度显示，打字机直接显示完整文本。"
      },
      "limits": {
        "typewriter": "只适合短句或开场白；长回答逐字显示会让人等待。",
        "blur-in": "按前缀增长识别新单元，整段替换会重置前缀；新单元错开 40ms，调度总时长封顶 320ms；不显示末尾光标。",
        "markdown": "调用方只在语义边界提交 emphasis 片段，组件不做增量解析。",
        "durations": "节奏只来自 motion token，不接受自定义 duration。"
      },
      "aliases": [
        "streaming text",
        "typewriter",
        "caret",
        "progressive markdown",
        "streaming blur-in"
      ],
      "replaces": [
        "手写 setInterval 打字机与闪烁光标"
      ],
      "example": "<StreamingText variant=\"fade\" blocks={[\"First block\", \"Second block\"]} />",
      "counterExample": "<StreamingText variant=\"caret\" text=\"…\" streaming={false} /> 时仍期待光标出现（光标只在 streaming 为真时保留）",
      "tokens": [
        "--content-primary",
        "--accent-container",
        "--text-body-md",
        "--text-label-sm--font-weight",
        "--motion-stream-in-duration",
        "--motion-stream-in-timing-function",
        "--motion-blur-in-duration",
        "--motion-blur-in-timing-function",
        "--motion-caret-blink-duration",
        "--motion-caret-blink-timing-function",
        "--motion-typewriter-duration",
        "--motion-markdown-flash-duration",
        "--motion-markdown-flash-timing-function"
      ]
    },
    "props": [
      {
        "name": "variant",
        "type": "\"fade\" | \"caret\" | \"typewriter\" | \"blur-in\" | \"markdown\"",
        "required": true,
        "description": "Presentation mode: fade, caret, typewriter, blur-in or markdown."
      },
      {
        "name": "blocks",
        "type": "string[]",
        "required": false,
        "defaultValue": "[]",
        "description": "Fade: committed blocks, oldest first."
      },
      {
        "name": "text",
        "type": "string",
        "required": false,
        "defaultValue": "",
        "description": "Blur-in, caret and typewriter: the text to reveal."
      },
      {
        "name": "streaming",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Blur-in and caret: whether text is still arriving."
      },
      {
        "name": "initialCharacters",
        "type": "number",
        "required": false,
        "defaultValue": "0",
        "description": "Typewriter: characters visible on mount."
      },
      {
        "name": "playing",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Typewriter: pause the cadence without losing the revealed text."
      },
      {
        "name": "onComplete",
        "type": "(() => void)",
        "required": false,
        "description": "Typewriter: fires once when the whole text is visible."
      },
      {
        "name": "segments",
        "type": "StreamingTextSegment[]",
        "required": false,
        "defaultValue": "[]",
        "description": "Markdown: committed segments, in order."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the rendered text root."
      }
    ],
    "demos": [
      {
        "name": "Streaming",
        "code": "export const Streaming = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-4\">\n    <StreamingText\n      variant=\"fade\"\n      blocks={[\n        \"Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.\",\n        \"Prompt volumes exceed 5,000 a week, so it is a good one to focus on.\",\n      ]}\n    />\n    <StreamingText variant=\"caret\" text=\"I pulled the top 25 videos\" streaming />\n    <StreamingText variant=\"typewriter\" text=\"I can help with that. Let me pull the numbers.\" />\n    <StreamingText\n      variant=\"blur-in\"\n      text=\"Battery life is the strongest angle, and it drives 40% of buyer questions.\"\n      streaming\n    />\n    <StreamingText\n      variant=\"markdown\"\n      segments={[\n        { id: \"lead\", content: \"The strongest angle is \" },\n        { id: \"commit\", content: \"battery life\", emphasis: true },\n        { id: \"tail\", content: \" — it drives 40% of buyer questions.\" },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Subagent",
    "slug": "subagent",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "子 Agent 任务的扁平 Trace 行：带语义分叉图标、状态、标题、agent meta、尾部动作与可折叠的返回工作或结果。",
    "meta": {
      "name": "Subagent",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "子 Agent 任务的扁平 Trace 行：带语义分叉图标、状态、标题、agent meta、尾部动作与可折叠的返回工作或结果。",
      "whenToUse": "主线程把一项独立任务委派给子 Agent 时，用一行显示委派任务、运行状态、角色或工具计数，展开查看子线程的工作或返回结果。",
      "whenNotToUse": [
        {
          "case": "主线程自己的单步工作",
          "useInstead": "Trace"
        },
        {
          "case": "ordered 工具调用列表",
          "useInstead": "ToolTimeline"
        },
        {
          "case": "静态说明卡片",
          "useInstead": "Card"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待：分叉图标用 content.tertiary，标题用次要色，sr-only 补全 Queued。",
        "running": "执行中：标题带 shimmer，分叉图标用 content.secondary；reduced motion 下 shimmer 静止。",
        "done": "完成：分叉图标回到 content.tertiary，标题保持次要色。",
        "error": "失败：分叉图标与标题使用 error 色。",
        "collapsed": "默认折叠，只显示一行任务标题、meta 与可选动作。",
        "expanded": "展开内容与行标题左对齐，只有 opacity / translate 过渡。",
        "reduced-motion": "chevron、面板与 shimmer 全部静止但状态文字仍可读。"
      },
      "limits": {
        "title": "title 必填；任务标题单行省略，完整内容仍可被辅助技术读取。",
        "meta": "meta 用于 agent 角色、工具数或简短进度；不要把结果放进 meta。",
        "children": "展开内容承载子线程日志或返回结果；不要嵌套第二个 Card。",
        "action": "action 渲染在 disclosure trigger 之外，避免按钮嵌套。"
      },
      "aliases": [
        "delegated agent",
        "child agent",
        "sub-agent row"
      ],
      "replaces": [
        "手写子 Agent 任务卡片"
      ],
      "example": "<Subagent title=\"Audit the auth middleware\" status=\"running\" meta=\"Explore agent · 4 tool calls\" defaultOpen>…</Subagent>",
      "counterExample": "<Subagent title=\"Audit auth\" status=\"running\" action={<button>Open</button>}>{/* action 不能放在 trigger 内 */}</Subagent>",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-caption",
        "--text-label-sm",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function",
        "--motion-spin-duration",
        "--motion-spin-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Task title shown on the row. Required."
      },
      {
        "name": "status",
        "type": "undefined | \"queued\" | \"running\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "queued",
        "description": "Status shown by the SR-only suffix and data-status. Defaults to \"queued\"."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing metadata, such as agent role or tool count."
      },
      {
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing action rendered outside the disclosure trigger."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": false,
        "description": "Optional child work or result shown aligned with the row title."
      },
      {
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Wrap the row in a disclosure trigger when children exist. Defaults to true."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the trigger requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the subagent wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "DelegatedWork",
        "code": "export const DelegatedWork = () => (\n  <div className=\"flex w-full max-w-lg flex-col gap-1\">\n    <Subagent\n      title=\"审查鉴权中间件\"\n      status=\"running\"\n      meta=\"Explore 子 Agent · 4 次工具调用\"\n      defaultOpen\n    >\n      <p className=\"text-body-sm text-content-secondary\">\n        发现两处未校验的重定向处理器；下一步检查会话 cookie 轮换。\n      </p>\n    </Subagent>\n    <Subagent title=\"复核重试分类\" status=\"done\" meta=\"Reviewer 子 Agent · 2 次工具调用\">\n      <p className=\"text-body-sm text-content-secondary\">\n        仅幂等请求会重试；分类与现有 helper 一致。\n      </p>\n    </Subagent>\n    <Subagent title=\"起草更新日志条目\" status=\"queued\" meta=\"Docs 子 Agent\" />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Suggestion",
    "slug": "suggestion",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "起始提示或后续建议列表：把建议渲染为可换行的全圆角 outlined Button，点击后把选中项交给调用方。",
    "meta": {
      "name": "Suggestion",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "起始提示或后续建议列表：把建议渲染为可换行的全圆角 outlined Button，点击后把选中项交给调用方。",
      "whenToUse": "空白对话需要给用户几个可直接选取的起始 prompt，或回答后提供简短后续建议时。",
      "whenNotToUse": [
        {
          "case": "在多个互斥值中选择一个",
          "useInstead": "Select"
        },
        {
          "case": "过滤列表或切换视图的标签",
          "useInstead": "Chip"
        },
        {
          "case": "一组命令或菜单动作",
          "useInstead": "Menu"
        }
      ],
      "variants": {},
      "states": {
        "idle": "每条建议渲染为 outlined Button，列表有可访问名称；可选 title 显示在列表上方。",
        "picked": "点击建议只调用 onSelect(item)；填入输入框或发送由调用方处理。",
        "disabled": "disabled 时所有建议按钮禁用并降低透明度。",
        "empty": "items 为空时不渲染任何内容。",
        "reduced-motion": "按钮只保留颜色过渡，reduced motion 下没有过渡；建议立即可用。"
      },
      "limits": {
        "label": "label 必填，成为建议列表的无障碍名称。",
        "items": "每条建议的 id 必须唯一；label 保持简短，超过一行会在按钮内省略。",
        "action": "组件不发送消息也不修改输入框，只通过 onSelect 返回被选项。",
        "shape": "使用 Button outlined 默认全圆角，不传 rounded-* 覆盖。"
      },
      "aliases": [
        "starter prompts",
        "prompt suggestions",
        "suggestion chips"
      ],
      "replaces": [
        "手写起始提示按钮组"
      ],
      "example": "<Suggestion label=\"Suggested prompts\" title=\"Try a prompt\" items={[{ id: \"deploy\", label: \"Why is the deploy slow?\" }]} onSelect={pick} />",
      "counterExample": "<Suggestion label=\"\" items={[]} onSelect={pick} />（label 必填；空列表不渲染）",
      "tokens": [
        "--surface-default",
        "--border-strong",
        "--content-secondary",
        "--accent-text",
        "--focus-ring",
        "--rounded-full",
        "--font-sans",
        "--text-label-sm",
        "--text-label-md",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the suggestion list. Required."
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "description": "Optional visible heading above the suggestions."
      },
      {
        "name": "items",
        "type": "SuggestionItem[]",
        "required": true,
        "description": "Suggestions rendered as full-radius outlined buttons."
      },
      {
        "name": "onSelect",
        "type": "(item: SuggestionItem) => void",
        "required": true,
        "description": "Called with the picked item when a suggestion is activated."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Disable every suggestion while the composer is unavailable."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "StarterPrompts",
        "code": "export const StarterPrompts = () => {\n  const [picked, setPicked] = useState<string | null>(null);\n  return (\n    <div className=\"flex w-full max-w-lg flex-col gap-3\">\n      <Suggestion\n        label=\"建议提示词\"\n        title=\"试试这些提示\"\n        items={ITEMS}\n        onSelect={(item) => setPicked(item.label)}\n      />\n      <p role=\"status\" className=\"min-h-5 text-body-sm text-content-secondary\">\n        {picked ? `已选择：${picked}` : \"选择一条建议开始。\"}\n      </p>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Task",
    "slug": "task",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "可折叠的具体任务清单：复用纯文本 Trace 行显示进度摘要与运行中 shimmer，清单项以弱化状态标记、可选文件 chip 与 meta 列出。",
    "meta": {
      "name": "Task",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "可折叠的具体任务清单：复用纯文本 Trace 行显示进度摘要与运行中 shimmer，清单项以弱化状态标记、可选文件 chip 与 meta 列出。",
      "whenToUse": "Agent 执行一组具体工作项（例如重构清单中的多个条目，并关联改动文件）时，用 Task 展示每项状态、涉及文件和整体进度。",
      "whenNotToUse": [
        {
          "case": "只展示改动前后的文件内容",
          "useInstead": "Diff 或 FileTree"
        },
        {
          "case": "工具调用及其输入输出证据",
          "useInstead": "ToolTimeline 或 ToolCall"
        },
        {
          "case": "按顺序排列但尚未执行的计划步骤",
          "useInstead": "Plan"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待：摘要行为纯文本，任务状态标记使用 content.tertiary。",
        "running": "至少一项进行中：摘要行标题带 shimmer，对应项显示旋转弧。",
        "done": "完成：摘要行保持纯文本，不显示完成对勾；任务状态标记使用 content.tertiary。",
        "error": "任一项失败：摘要行标题与失败项使用 error 色，失败项显示状态标记。",
        "collapsed": "默认展开；点击摘要行可折叠或通过 open / onOpenChange 控制。",
        "file": "传入 file 时在任务标题旁显示等宽文件 chip；不改变任务语义。",
        "reduced-motion": "行入场位移、标题 shimmer 与旋转弧立即静止，任务与状态词保持可读。"
      },
      "limits": {
        "label": "label 必填，成为任务列表的无障碍名称。",
        "heading": "heading 必填，作为 Trace 行的可见标题。",
        "items": "每项 id 必须唯一；file 只用于标示相关文件，不读取文件内容。",
        "scope": "Task 是工作清单，不是工具调用时间线也不是计划步骤；工具证据交给 ToolTimeline。"
      },
      "aliases": [
        "task list",
        "task checklist",
        "work items"
      ],
      "replaces": [
        "手写任务清单卡片与状态圆点"
      ],
      "example": "<Task label=\"Refactor tasks\" heading=\"Refactor sync pipeline\" items={[{ id: \"read\", title: \"Read the sync helper\", status: \"done\", file: \"src/lib/sync.ts\" }, { id: \"test\", title: \"Add a regression test\", status: \"running\", file: \"src/lib/sync.test.ts\" }]} />",
      "counterExample": "<Task label=\"\" heading=\"\" items={[]} />（label 与 heading 必填）",
      "tokens": [
        "--surface-muted",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--rounded-sm",
        "--font-mono",
        "--text-label-sm",
        "--text-body-sm",
        "--text-caption",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function",
        "--motion-spin-duration",
        "--motion-spin-timing-function",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the task list. Required."
      },
      {
        "name": "heading",
        "type": "string",
        "required": true,
        "description": "Visible heading shown in the Trace row. Required."
      },
      {
        "name": "items",
        "type": "TaskItem[]",
        "required": true,
        "description": "Checklist items rendered from top to bottom."
      },
      {
        "name": "summary",
        "type": "string",
        "required": false,
        "description": "Localized progress summary shown in the heading row. Defaults to \"{done} of {total} tasks done\"."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Expand the checklist on mount when uncontrolled. Defaults to true."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the disclosure requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trace root."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "RefactorChecklist",
        "code": "export const RefactorChecklist = () => (\n  <div className=\"w-full max-w-lg\">\n    <Task\n      label=\"重构任务\"\n      heading=\"重构同步管线\"\n      summary=\"已完成 2 / 4 项\"\n      items={[\n        { id: \"read\", title: \"阅读同步 helper\", status: \"done\", file: \"src/lib/sync.ts\" },\n        { id: \"retry\", title: \"让请求走重试 helper\", status: \"done\", file: \"src/lib/sync.ts\" },\n        {\n          id: \"hook\",\n          title: \"更新同步 hook\",\n          status: \"running\",\n          file: \"src/hooks/useSync.ts\",\n          meta: \"1 个文件\",\n        },\n        { id: \"test\", title: \"补充回归测试\", status: \"queued\", file: \"src/lib/sync.test.ts\" },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "Terminal",
    "slug": "terminal",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "带流式输出、状态词与图标复制命令按钮的终端命令块：等宽输出面复用 Trace 外壳与 CodeBlock 的剪贴板契约，复制按钮带 Tooltip，支持本地化标签。",
    "meta": {
      "name": "Terminal",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "带流式输出、状态词与图标复制命令按钮的终端命令块：等宽输出面复用 Trace 外壳与 CodeBlock 的剪贴板契约，复制按钮带 Tooltip，支持本地化标签。",
      "whenToUse": "Agent 执行一条 shell 命令并逐行返回输出时，展示命令、状态和可复制的命令文本。",
      "whenNotToUse": [
        {
          "case": "展示普通代码片段或补丁而不是命令",
          "useInstead": "CodeBlock"
        },
        {
          "case": "多个步骤需要按顺序列出状态",
          "useInstead": "ToolTimeline"
        },
        {
          "case": "命令还没有输出、只需要等待状态",
          "useInstead": "StatusIndicator"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待执行：标题使用次要色，状态词默认 Queued，不渲染状态图标。",
        "running": "执行中：标题带 shimmer，状态词默认 Running；可配合 streaming 显示光标。",
        "done": "完成：标题保持次要色，状态词默认 Done，不渲染完成对勾。",
        "error": "失败：标题使用 error-base，状态词默认 Error。",
        "copy": "复制命令：图标按钮通过 Tooltip 与 role=status 反馈成功或失败；成功切换对勾与 accent 色，失败显示错误图标与 error 色，失败不禁用。",
        "reduced-motion": "光标闪烁与状态过渡移除，命令、输出和状态词保持可见。"
      },
      "limits": {
        "copy": "复制的是去掉末尾换行的 command 文本，不包含输出；失败时不禁用按钮，可重复点击；成功反馈 2 秒、失败反馈 4 秒，重复点击重新计时；Tooltip 同步显示复制/已复制/复制失败。",
        "output": "输出保留换行并自动换行，长命令与长行在 320px 宽度内不会撑破页面。",
        "label": "label 必填，成为终端分组的无障碍名称；标题默认 Terminal，可传 title 本地化。",
        "labels": "默认状态词与复制 Tooltip 文案为英文；需要本地化时传入 labels。copy / copied / failed 同时用于 Tooltip 与 aria-label。"
      },
      "aliases": [
        "shell block",
        "command output",
        "terminal block"
      ],
      "replaces": [
        "手写 pre + 复制命令按钮"
      ],
      "example": "<Terminal label=\"Test run\" command=\"pnpm test src/sync\" status=\"done\" output=\"✓ 3 tests passed\" />",
      "counterExample": "<Terminal command=\"pnpm build\" />（label 必填）",
      "tokens": [
        "--surface-default",
        "--surface-raised",
        "--surface-raised-high",
        "--border-default",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--accent-text",
        "--error-base",
        "--success-base",
        "--focus-ring",
        "--font-mono",
        "--text-code",
        "--text-label-sm",
        "--text-caption",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-caret-blink-duration",
        "--motion-caret-blink-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-spin-duration",
        "--motion-spin-timing-function",
        "--motion-swap-out-duration",
        "--motion-swap-out-timing-function",
        "--motion-swap-in-duration",
        "--motion-swap-in-timing-function",
        "--rounded-md",
        "--elevation-overlay-shadow"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the terminal group. Required."
      },
      {
        "name": "command",
        "type": "string",
        "required": true,
        "description": "Shell command shown after the prompt. Required."
      },
      {
        "name": "output",
        "type": "string",
        "required": false,
        "description": "Output text printed under the command; newlines are preserved."
      },
      {
        "name": "status",
        "type": "undefined | \"queued\" | \"running\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "running",
        "description": "Command state shown by the status mark and state word. Defaults to \"running\"."
      },
      {
        "name": "streaming",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Show the streaming caret under the output. Defaults to false."
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "defaultValue": "Terminal",
        "description": "Visible heading of the trace shell. Defaults to \"Terminal\"."
      },
      {
        "name": "labels",
        "type": "TerminalLabels",
        "required": false,
        "description": "Localized copy feedback, prompt prefix and state words."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the trace shell."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "TerminalRuns",
        "code": "export const TerminalRuns = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Terminal\n      label=\"测试运行\"\n      title=\"终端\"\n      command=\"pnpm test src/sync\"\n      status=\"running\"\n      streaming\n      output={\"RUN  v3.2.4 /app\\n✓ 重试失败的同步\"}\n      labels={{\n        copy: \"复制命令\",\n        copied: \"已复制\",\n        failed: \"复制失败\",\n        ariaLabel: \"复制命令\",\n        status: { queued: \"等待\", running: \"运行中\", done: \"已完成\", error: \"失败\" },\n      }}\n    />\n    <Terminal\n      label=\"构建命令\"\n      title=\"终端\"\n      command=\"pnpm build\"\n      status=\"done\"\n      output={\"✓ 1.2\\u00a0秒内完成构建\"}\n      labels={{\n        copy: \"复制命令\",\n        copied: \"已复制\",\n        failed: \"复制失败\",\n        ariaLabel: \"复制命令\",\n        status: { queued: \"等待\", running: \"运行中\", done: \"已完成\", error: \"失败\" },\n      }}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "TestResults",
    "slug": "test-results",
    "category": "Conversation",
    "status": "stable",
    "since": "0.8.0",
    "description": "扁平的测试结果列表：可选标题、摘要与重跑动作，每行弱化状态图标 + sr-only 状态词、测试名、耗时与失败输出。",
    "meta": {
      "name": "TestResults",
      "category": "Conversation",
      "status": "stable",
      "since": "0.8.0",
      "description": "扁平的测试结果列表：可选标题、摘要与重跑动作，每行弱化状态图标 + sr-only 状态词、测试名、耗时与失败输出。",
      "whenToUse": "Agent 运行测试后，用紧凑列表展示通过、失败、跳过与运行中的测试，并让失败详情在对应行下方展开。",
      "whenNotToUse": [
        {
          "case": "展示终端原始输出流",
          "useInstead": "Terminal"
        },
        {
          "case": "多步骤工具执行进度",
          "useInstead": "ToolTimeline"
        },
        {
          "case": "静态说明卡片",
          "useInstead": "Card"
        }
      ],
      "variants": {},
      "states": {
        "passed": "通过：弱化对勾图标使用 content.tertiary，测试名用 content.primary。",
        "failed": "失败：X 图标与测试名用 error 色，failure 输出与测试名左对齐，不带左侧细线。",
        "skipped": "跳过：弱化横线图标，测试名用次要色。",
        "running": "运行中：旋转弧播放；reduced motion 下静止，由状态词表达运行。",
        "queued": "等待：弱化时钟图标，测试名用次要色。",
        "summary": "标题行显示可选 heading、summary 和尾部 action；没有这三者时不渲染标题行。",
        "reduced-motion": "旋转弧停止且无过渡动画，状态词与失败输出保持可见。"
      },
      "limits": {
        "label": "label 必填，成为测试列表的无障碍名称。",
        "status": "每个状态都有可见图标与 sr-only 状态词；颜色不是唯一信号。",
        "failure": "failure 仅在对应行下方展示，使用等宽字体和 error 色，不塞进 heading。",
        "action": "action 放在标题行尾部，例如重跑 Button；组件不自行执行测试或读取结果文件。"
      },
      "aliases": [
        "test run",
        "test suite results",
        "test summary"
      ],
      "replaces": [
        "手写测试结果卡片 + 状态圆点"
      ],
      "example": "<TestResults label=\"Test suite\" heading=\"Tests\" summary=\"1 passed · 1 failed\" items={[{ id: \"sync\", name: \"retries a failed sync\", status: \"passed\", duration: \"8ms\" }, { id: \"banner\", name: \"renders a sync banner\", status: \"failed\", duration: \"14ms\", failure: \"Expected ‘Saved’\" }]} />",
      "counterExample": "<TestResults label=\"\" items={[]} />（label 必填；失败详情只能放在对应行的 failure 中）",
      "tokens": [
        "--error-base",
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--focus-ring",
        "--rounded-md",
        "--font-mono",
        "--text-caption",
        "--text-label-sm",
        "--text-body-sm",
        "--motion-spin-duration",
        "--motion-spin-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name of the results list. Required."
      },
      {
        "name": "heading",
        "type": "string",
        "required": false,
        "description": "Optional visible heading above the list."
      },
      {
        "name": "summary",
        "type": "string",
        "required": false,
        "description": "Optional visible summary, e.g. \"2 passed · 1 failed\"."
      },
      {
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing action, such as a rerun Button."
      },
      {
        "name": "items",
        "type": "TestResultItem[]",
        "required": true,
        "description": "Ordered test rows."
      },
      {
        "name": "labels",
        "type": "Partial<Record<TestResultStatus, string>>",
        "required": false,
        "description": "Localized status words used for screen readers and labels."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the wrapper."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "TestRun",
        "code": "export const TestRun = () => (\n  <div className=\"w-full max-w-lg\">\n    <TestResults\n      label=\"同步测试套件\"\n      heading=\"同步测试\"\n      summary=\"2 通过 · 1 失败 · 1 跳过\"\n      labels={{\n        passed: \"通过\",\n        failed: \"失败\",\n        skipped: \"跳过\",\n        running: \"运行中\",\n        queued: \"等待\",\n      }}\n      items={[\n        { id: \"retry\", name: \"重试失败的同步\", status: \"passed\", duration: \"8ms\" },\n        {\n          id: \"banner\",\n          name: \"渲染同步提示条\",\n          status: \"failed\",\n          duration: \"14ms\",\n          failure: \"预期重试按钮显示“已保存”\\n实际显示“同步失败”\",\n        },\n        { id: \"empty\", name: \"空闲时隐藏提示条\", status: \"skipped\" },\n        { id: \"queue\", name: \"排队后续消息\", status: \"running\" },\n      ]}\n    />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "ToolCall",
    "slug": "tool-call",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "共享扁平 Trace 行上的单次工具调用：默认纯文本，可选真实工具图标与行内摘要；折叠态给结论、展开态给证据，展开即时改变布局，只让 opacity / translate 动。",
    "meta": {
      "name": "ToolCall",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "共享扁平 Trace 行上的单次工具调用：默认纯文本，可选真实工具图标与行内摘要；折叠态给结论、展开态给证据，展开即时改变布局，只让 opacity / translate 动。",
      "whenToUse": "把一次工具调用收成可展开的一行，在对话里保留 input / output 证据而不倾倒原始 JSON。",
      "whenNotToUse": [
        {
          "case": "多次工具调用需要按时间轴排列",
          "useInstead": "ToolTimeline"
        },
        {
          "case": "需要人类授权才能继续",
          "useInstead": "Confirmation"
        },
        {
          "case": "只是静态信息卡片",
          "useInstead": "Card"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待执行：标题使用次要色，状态名经 sr-only 补全；不渲染默认状态图标。",
        "running": "执行中：标题带 shimmer，状态名经 sr-only 补全。",
        "done": "完成：标题保持次要色，不渲染完成对勾。",
        "error": "失败：标题使用 error-base，状态名经 sr-only 补全。",
        "collapsed": "默认折叠，只显示标题、可选 summary、meta 与 chevron。",
        "expanded": "展开内容与标题左对齐（无 icon 时不缩进），只有 opacity / translate 过渡。",
        "reduced-motion": "chevron 旋转与面板淡入位移立即完成，shimmer 静止。"
      },
      "limits": {
        "layout": "展开即时改变布局，不得对 height / grid-template 做过渡。",
        "titleRow": "标题单行省略；可选 summary 在圆点后显示并截断；完整标题、摘要与状态仍可被辅助技术读取。",
        "panel": "面板通过 overflow-hidden 裁切，关闭时从 DOM 移除；正文与标题文字左对齐。",
        "icon": "icon 仅用于真实工具/技能图标，不提供 sparkle、brain 或完成对勾等默认装饰。"
      },
      "aliases": [
        "tool-call line",
        "function-call line",
        "tool line"
      ],
      "replaces": [
        "手写 details/summary 工具调用"
      ],
      "example": "<ToolCall title=\"Searched the web\" status=\"done\" meta=\"12 results\" defaultOpen>…</ToolCall>",
      "counterExample": "<ToolCall title=\"Searched the web\" status=\"running\">…</ToolCall> 嵌套在 ToolTimeline 中（两者只选其一）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-body-md",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "One-line tool call label shown in the trigger row. Required."
      },
      {
        "name": "status",
        "type": "undefined | \"queued\" | \"running\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "queued",
        "description": "Tool status used for the title shimmer, error tone and screen-reader suffix. Defaults to \"queued\"."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing metadata rendered at the end of the trigger row."
      },
      {
        "name": "summary",
        "type": "ReactNode",
        "required": false,
        "description": "Optional inline summary rendered after a dot, e.g. a path or result count."
      },
      {
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "description": "Optional semantic leading icon, e.g. a real tool or skill glyph."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": false,
        "description": "Expandable evidence shown in the flat detail body."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the trigger requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the tool-call line."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "ToolCalls",
        "code": "export const ToolCalls = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-2\">\n    <ToolCall title=\"Searched the web\" status=\"done\" meta=\"12 results\" defaultOpen>\n      <ul className=\"flex flex-col gap-2\">\n        <li>\n          <b className=\"text-label-md text-content-primary\">wrenfield.com</b> — Battery life guide\n        </li>\n        <li>\n          <b className=\"text-label-md text-content-primary\">ebike-review.com</b> — Range in cold\n          weather\n        </li>\n        <li>\n          <b className=\"text-label-md text-content-primary\">reddit.com</b> — r/ebikes battery thread\n        </li>\n      </ul>\n    </ToolCall>\n    <ToolCall title=\"Scrubbing YouTube videos\" status=\"running\" meta=\"3 sources\">\n      <p>Reading titles and captions from 3 videos.</p>\n    </ToolCall>\n  </div>\n);"
      }
    ]
  },
  {
    "name": "ToolTimeline",
    "slug": "tool-timeline",
    "category": "Conversation",
    "status": "stable",
    "since": "0.4.0",
    "description": "扁平的有序工具行：默认纯文本，可选真实工具图标；运行中标题 shimmer，完成态保持次要色、错误态使用 error 色，新行用 row-in 进入，不再使用状态圆点或竖轨。",
    "meta": {
      "name": "ToolTimeline",
      "category": "Conversation",
      "status": "stable",
      "since": "0.4.0",
      "description": "扁平的有序工具行：默认纯文本，可选真实工具图标；运行中标题 shimmer，完成态保持次要色、错误态使用 error 色，新行用 row-in 进入，不再使用状态圆点或竖轨。",
      "whenToUse": "一次回答包含多个工具调用，需要按顺序展示进度与结果，并给出计数标题时。",
      "whenNotToUse": [
        {
          "case": "只需要单个可展开详情的工具调用",
          "useInstead": "ToolCall"
        },
        {
          "case": "展示可测量的整体完成百分比",
          "useInstead": "Progress"
        },
        {
          "case": "展示等待中的单一状态词",
          "useInstead": "StatusIndicator"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待执行：标题使用 content.tertiary，状态词经 sr-only 补全 Queued。",
        "running": "执行中：标题走 bds-chat-shimmer-text 扫光，状态词经 sr-only 补全 Running。",
        "done": "完成：标题使用 content.secondary，不渲染绿色对勾，状态词经 sr-only 补全 Done。",
        "error": "失败：标题使用 error-base，状态词经 sr-only 补全 Error。",
        "icon": "传入 icon 时显示可选真实工具图标；没有默认状态图标兜底。",
        "heading": "传入 heading 时作为 aria-live=polite 的辅助标题显示在列表上方，使用 body-sm secondary。",
        "reduced-motion": "新行 row-in 与标题 shimmer 立即静止，标题和状态词保持可读。"
      },
      "limits": {
        "order": "列表使用 ol；每条 item 的 id 必须唯一，顺序即展示顺序。",
        "label": "label 必填，成为列表的无障碍名称。",
        "row": "行不套卡片、竖轨或圆形底座；默认为文本行，可选 icon 必须来自真实工具语义；标题 text-body-md 400，meta 使用 body-sm content.tertiary。"
      },
      "aliases": [
        "tool log",
        "flat tool timeline",
        "tool activity rows"
      ],
      "replaces": [
        "手写带竖轨的时间轴列表与状态圆点"
      ],
      "example": "<ToolTimeline label=\"Tool activity\" heading=\"Running 2 tools\" items={[{ id: \"search\", title: \"Searching\", status: \"running\" }]} />",
      "counterExample": "<ToolTimeline items={items} label=\"\" />（label 必填）",
      "tokens": [
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--rounded-md",
        "--text-body-md",
        "--text-body-sm",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function"
      ]
    },
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Accessible name for the ordered tool list. Required."
      },
      {
        "name": "heading",
        "type": "ReactNode",
        "required": false,
        "description": "Optional live status caption shown above the list."
      },
      {
        "name": "items",
        "type": "ToolTimelineItem[]",
        "required": true,
        "description": "Ordered tool calls rendered from top to bottom."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the timeline root."
      }
    ],
    "demos": [
      {
        "name": "ToolTimeline",
        "code": "export const ToolTimeline = () => (\n  <DemoPlayback>\n    <ToolTimelineRoot\n      label=\"Tool activity\"\n      heading=\"Running 2 tools\"\n      className=\"max-w-md\"\n      items={[\n        { id: \"brainstorm\", title: \"Brainstorm capabilities\", status: \"done\" },\n        {\n          id: \"youtube\",\n          title: \"Scrubbing YouTube videos\",\n          status: \"running\",\n          meta: \"3 files\",\n        },\n        { id: \"draft\", title: \"Writing capabilities\", status: \"queued\" },\n      ]}\n    />\n  </DemoPlayback>\n);"
      }
    ]
  },
  {
    "name": "Trace",
    "slug": "trace",
    "category": "Conversation",
    "status": "stable",
    "since": "0.7.0",
    "description": "共享的扁平 Agent 步骤行：默认纯文本，可选真实语义前置图标、行内摘要、尾部 meta 与动作，以及可折叠详情；展开内容与标题左对齐，仅 opacity / translate 过渡，不做高度动画。",
    "meta": {
      "name": "Trace",
      "category": "Conversation",
      "status": "stable",
      "since": "0.7.0",
      "description": "共享的扁平 Agent 步骤行：默认纯文本，可选真实语义前置图标、行内摘要、尾部 meta 与动作，以及可折叠详情；展开内容与标题左对齐，仅 opacity / translate 过渡，不做高度动画。",
      "whenToUse": "展示 Agent 工作流里的单个步骤（推理、计划、终端命令等），并让 Reasoning、Plan、Terminal 共享同一套扁平行、运行中标题 shimmer 与折叠交互时。",
      "whenNotToUse": [
        {
          "case": "展开后要展示工具调用的输入输出证据",
          "useInstead": "ToolCall"
        },
        {
          "case": "多个工具调用需要按顺序展示进度",
          "useInstead": "ToolTimeline"
        },
        {
          "case": "只是静态信息卡片，没有状态或折叠",
          "useInstead": "Card"
        }
      ],
      "variants": {},
      "states": {
        "queued": "等待：标题使用次要色，状态词经 sr-only 补全 Queued；不渲染默认前置图标。",
        "running": "执行中：标题走 bds-chat-shimmer-text 扫光，状态词经 sr-only 补全 Running；reduced motion 下静止但可读。",
        "done": "完成：标题保持 content.secondary，不渲染完成对勾；hover、focus 或展开时提亮到 content.primary。",
        "error": "失败：标题使用 error-base，状态词经 sr-only 补全 Error。",
        "icon": "传入 icon 时显示可选的真实语义图标（如调用方提供的工具或来源图标）；没有默认状态图标兜底。",
        "collapsed": "默认折叠，只显示标题行、可选 summary、meta 与 chevron；有 children 时标题行是 disclosure 触发按钮。",
        "expanded": "展开内容与标题左对齐：无 icon 时 pl-0，有 icon 时 pl-6；只有 opacity / translate 过渡，不做高度动画。",
        "action": "action 作为触发按钮的兄弟节点渲染，不进入触发按钮的无障碍名称。",
        "static": "collapsible=false 或没有 children 时只渲染静态标题行；children 仍与标题左对齐展示。",
        "reduced-motion": "chevron 旋转与面板淡入位移立即完成，标题 shimmer 静止且文本可读。"
      },
      "limits": {
        "layout": "展开即时改变布局，不得对 height 或 grid-template 做过渡；扁平行不套 Card；hover/focus 不用整行背景块，只提亮文字并旋转 chevron。",
        "heading": "title 必填；标题单行省略，完整标题、summary 与状态名仍可被辅助技术读取。",
        "action": "action 放在触发按钮之外，避免按钮内嵌套按钮。",
        "panel": "面板通过 overflow-hidden 裁切，关闭时从 DOM 移除；正文与标题文字左对齐，不再绘制左侧竖线。",
        "row": "行使用 min-h-7 / py-1 的紧凑扁平行；标题 text-body-md 14/20 400，rest content.secondary，hover/focus/open content.primary；meta 使用 body-sm content.tertiary。"
      },
      "aliases": [
        "flat trace",
        "trace line",
        "agent step row"
      ],
      "replaces": [
        "手写步骤行 + 卡片外壳"
      ],
      "example": "<Trace title=\"Read the sync hook\" status=\"done\" meta=\"12 lines\" defaultOpen><p>Reuses the existing retry callback.</p></Trace>",
      "counterExample": "<Trace title=\"Read the sync hook\" status=\"done\" action={<button>复制</button>}>{/* 可折叠时 action 不放进 trigger 内部 */}</Trace>",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-body-md",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Visible step heading. Required."
      },
      {
        "name": "status",
        "type": "undefined | \"queued\" | \"running\" | \"done\" | \"error\"",
        "required": false,
        "defaultValue": "queued",
        "description": "Step status shown by the visual tone and screen-reader suffix. Defaults to \"queued\"."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing metadata rendered at the end of the heading row."
      },
      {
        "name": "summary",
        "type": "ReactNode",
        "required": false,
        "description": "Optional inline summary rendered after a dot, e.g. a reasoning preview or file path."
      },
      {
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "description": "Optional semantic leading icon, such as a caller-supplied tool or source glyph."
      },
      {
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "description": "Optional trailing action rendered as a sibling of the disclosure trigger."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": false,
        "description": "Detail revealed below the heading; omit for a heading-only step."
      },
      {
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Wrap the heading in a disclosure button when children exist. Defaults to true."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the trigger requests an expand or collapse."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the flat trace root."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "TraceSteps",
        "code": "export const TraceSteps = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-1\">\n    <Trace title=\"已读取同步 Hook\" status=\"done\" meta=\"12 行\" defaultOpen>\n      <p>Hook 已经维护 pending 与 failed 状态，失败提示条可以直接调用重试回调。</p>\n    </Trace>\n    <Trace title=\"正在运行同步测试\" status=\"running\" meta=\"2 个套件\" />\n    <Trace title=\"等待更新更新日志\" status=\"queued\" />\n  </div>\n);"
      }
    ]
  },
  {
    "name": "WorkLog",
    "slug": "work-log",
    "category": "Conversation",
    "status": "stable",
    "since": "0.9.0",
    "description": "轮级工作摘要：运行中展开、完成后自动收起为安静的单行摘要，错误与停止保持展开；头部与工作行均为纯文本，不带 sparkle 等装饰图标，内部承载扁平的 Reasoning / ToolCall / ToolTimeline 行。",
    "meta": {
      "name": "WorkLog",
      "category": "Conversation",
      "status": "stable",
      "since": "0.9.0",
      "description": "轮级工作摘要：运行中展开、完成后自动收起为安静的单行摘要，错误与停止保持展开；头部与工作行均为纯文本，不带 sparkle 等装饰图标，内部承载扁平的 Reasoning / ToolCall / ToolTimeline 行。",
      "whenToUse": "把一轮 Agent 的思考与工具调用收成一个可展开的工作记录，在运行中显示进度，完成后让答案成为主角，按需展开查看证据。",
      "whenNotToUse": [
        {
          "case": "只需要展示单个步骤的详情，没有多个工作行需要成组折叠",
          "useInstead": "Trace 或 ToolCall"
        },
        {
          "case": "需要用户批准或拒绝才能继续",
          "useInstead": "Confirmation"
        },
        {
          "case": "需要展示可测量的完成百分比",
          "useInstead": "Progress"
        }
      ],
      "variants": {},
      "states": {
        "running": "运行中：默认展开，标题带 shimmer，meta 可显示计时或步数；用户仍可手动收起。",
        "done": "已完成：从运行态进入完成态时，在未手动切换且焦点不在内容内的情况下自动收起；之后可手动展开。",
        "error": "失败：保持展开且头部为不可折叠的静态行，标题使用 error-base。",
        "stopped": "已停止：保持展开且头部不可折叠，未完成条目不伪装成完成。",
        "focus": "焦点保护：自动收起不会隐藏当前焦点所在的内容；手动收起经由 trigger 的键盘或指针操作。",
        "controlled": "支持受控 open / onOpenChange；error 与 stopped 强制展开，不会被受控关闭。",
        "reduced-motion": "标题 shimmer、chevron 旋转与面板位移立即静止，文案与状态保持可读。"
      },
      "limits": {
        "header": "头部为纯文本行：title 必填；不渲染 sparkle、spinner 或完成对勾等前置图标；meta 右对齐；只有存在 children 且状态不是 error/stopped 时才渲染 chevron。",
        "layout": "展开即时改变布局，不对高度做动画；展开后的子行整体缩进 16px、间距 4px；子行详情与子行标题左对齐，答案正文回到外层左缘。",
        "body": "children 为扁平工作行（如 Reasoning、ToolCall、ToolTimeline、Plan）；不要套卡片；没有 children 时只渲染静态摘要行。",
        "autoCollapse": "默认 autoCollapse=true：仅在 running→done、用户未手动切换且焦点不在内容内时自动收起；error/stopped 始终展开；需要“下次输入再收起”时使用受控 open 或 autoCollapse=false。",
        "announcement": "可选 announcement 以 sr-only role=status aria-live=polite 播报非计时状态短语，例如开始处理/已完成/处理失败；不要传入每秒变化的计时或推理正文。",
        "a11y": "可折叠时头部由 Base UI Collapsible Trigger 驱动，提供 aria-expanded 与 aria-controls，Enter/Space 可切换；静态 error/stopped 头部不渲染为按钮。"
      },
      "aliases": [
        "agent work log",
        "activity log",
        "turn work summary",
        "work group",
        "thinking group"
      ],
      "replaces": [
        "手写轮级折叠 + 多行 Trace 堆叠"
      ],
      "example": "<WorkLog status=\"running\" title=\"正在运行 pnpm test src/retry\" meta=\"用时 3 秒\" announcement=\"开始处理\"><Reasoning title=\"思考\" preview=\"…\" status=\"done\" streaming={false} /><ToolCall title=\"运行\" meta=\"12 passed\" status=\"running\">…</ToolCall></WorkLog>",
      "counterExample": "<WorkLog status=\"done\"><div className=\"rounded-lg border\">…</div></WorkLog>（工作行使用扁平行，不套卡片；WorkLog 需要 title）",
      "tokens": [
        "--content-primary",
        "--content-secondary",
        "--content-tertiary",
        "--error-base",
        "--focus-ring",
        "--rounded-md",
        "--text-body-md",
        "--text-body-sm",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function",
        "--motion-row-in-duration",
        "--motion-row-in-timing-function",
        "--motion-shimmer-duration",
        "--motion-shimmer-timing-function"
      ]
    },
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Visible summary for the work, e.g. \"Completed in 3s\" or \"Running pnpm test\". Required."
      },
      {
        "name": "status",
        "type": "undefined | \"running\" | \"done\" | \"error\" | \"stopped\"",
        "required": false,
        "defaultValue": "done",
        "description": "Work state; error and stopped lock the body open. Defaults to \"done\"."
      },
      {
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "description": "Optional right-aligned summary such as elapsed time or step/tool counts."
      },
      {
        "name": "autoCollapse",
        "type": "boolean",
        "required": false,
        "defaultValue": "true",
        "description": "Collapse automatically when running becomes done unless the user toggled it or focus is inside. Defaults to true."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "description": "Start expanded when uncontrolled. Defaults to true unless status is \"done\"."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Controlled expanded state. Ignored while status is \"error\" or \"stopped\"."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Called when the disclosure requests an expand or collapse."
      },
      {
        "name": "announcement",
        "type": "string",
        "required": false,
        "description": "Localized, non-ticking status phrase announced to assistive technology; omit to stay silent."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": false,
        "description": "Flat work rows revealed when expanded."
      },
      {
        "name": "className",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the root."
      },
      {
        "name": "ref",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "description": ""
      }
    ],
    "demos": [
      {
        "name": "WorkLogStates",
        "code": "export const WorkLogStates = () => (\n  <div className=\"flex w-full max-w-lg flex-col gap-4\">\n    <WorkLog\n      status=\"running\"\n      title=\"正在运行 pnpm test src/retry\"\n      meta=\"用时 2 秒\"\n      announcement=\"开始处理\"\n    >\n      <ReasoningRows />\n    </WorkLog>\n    <WorkLog status=\"done\" title=\"已完成，用时 3 秒\" meta=\"3 段思考 · 5 个工具\">\n      <ReasoningRows />\n    </WorkLog>\n    <WorkLog status=\"error\" title=\"处理失败，用时 2 秒\" meta=\"3 段思考 · 5 个工具\">\n      <ReasoningRows />\n      <ToolCall\n        title=\"运行\"\n        summary=\"pnpm test src/retry\"\n        meta=\"1 failed\"\n        status=\"error\"\n        defaultOpen\n      >\n        <pre className=\"font-mono text-body-sm whitespace-pre-wrap\">\n          Expected 2 retries, received 3\n        </pre>\n      </ToolCall>\n    </WorkLog>\n    <WorkLog status=\"stopped\" title=\"已停止，用时 2 秒\" meta=\"3 段思考 · 5 个工具\">\n      <ReasoningRows />\n    </WorkLog>\n  </div>\n);"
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
      "whenToUse": "一组针对当前对象的次要动作，例如“重命名 / 复制 / 删除”；也用于紧凑的链接菜单，例如页头的语言切换。",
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
        "MenuTrigger": "打开菜单的控件，支持 render。",
        "MenuContent": "Portal + Positioner + Popup；接受 side、align、sideOffset、alignOffset、collisionPadding 与 className。",
        "MenuItem": "一条命令；data-highlighted 表示键盘高亮。",
        "MenuGroup": "动作分组。",
        "MenuGroupLabel": "分组标题。",
        "MenuRadioGroup": "受控的单选分组；value / onValueChange 由调用方维护。",
        "MenuRadioItem": "分组内的单选项，向辅助技术暴露 menuitemradio 与 aria-checked；默认 closeOnClick=false，选中后保持菜单打开以便连续选择。",
        "MenuRadioItemIndicator": "选中项的勾选标记。",
        "MenuSeparator": "分组之间的分隔线。"
      },
      "states": {
        "open": "打开：MenuContent 以 Portal 渲染，键盘与指针高亮由底座管理。",
        "focus-return": "关闭时：键盘关闭（Escape）与菜单项选择沿用底座默认行为，焦点回到触发按钮或被动作移动到的新控件；点击外部（outside press）且非键盘操作时不抢回焦点，避免指针用户看到触发按钮的 focus ring，同时让外部可聚焦目标保持自己的焦点。",
        "reduced-motion": "菜单开合过渡移除，选择与焦点行为不变。"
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
      "example": "<Menu><MenuTrigger render={<Button />}>更多</MenuTrigger><MenuContent><MenuItem>重命名</MenuItem></MenuContent></Menu>",
      "tokens": [
        "--surface-default",
        "--surface-muted",
        "--border-default",
        "--elevation-overlay-shadow",
        "--focus-ring",
        "--accent-text"
      ],
      "counterExample": "<Menu><MenuTrigger>状态</MenuTrigger><MenuContent><MenuItem>已完成</MenuItem></MenuContent></Menu>"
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
        "description": "Determines if the menu enters a modal state when open.\n- `true`: user interaction is limited to the menu: document page scroll is locked and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed.\n\nOn touch devices, a `true` modal blocks outside taps but leaves the page scrollable unless the popup spans nearly the full viewport width, matching native iOS behavior.\n\nNested menus ignore this prop, and menus opened by hover are never modal."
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
        "description": "Event handler called after any animations complete when the menu is opened or closed."
      },
      {
        "name": "onItemHighlighted",
        "type": "((highlightedItem: HTMLElement, eventDetails: MenuRootHighlightEventDetails) => void)",
        "required": false,
        "description": "Callback fired when an item is highlighted or unhighlighted.\nReceives the highlighted item element (or `undefined` if no item is highlighted) and details\ncontaining the reason for the change, the event, and the item's text label.\nThe `reason` can be:\n- `'keyboard'`: the highlight changed due to keyboard navigation.\n- `'pointer'`: the highlight changed due to pointer hovering. The event may be a `MouseEvent`\n  rather than a `PointerEvent`.\n- `'none'`: the highlight changed for another reason, such as automatic highlighting while\n  filtering, the item list changing, or the popup opening or closing."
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
        "defaultValue": "false",
        "description": "When in a submenu, determines whether pressing the Escape key\ncloses the entire menu, or only the current child menu."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<MenuRootActions | null>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: Ends the closing phase of the menu after an externally controlled closing animation finishes.\n  Call `preventUnmountOnClose()` in `onOpenChange` first, otherwise the menu completes closing on its own.\n  Whether it leaves the DOM is decided by `keepMounted` on the portal.\n- `close`: Closes the menu imperatively when called."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the menu is associated with.\nThis is useful in conjunction with the `open` prop to create a controlled menu.\nThere's no need to specify this prop when the menu is uncontrolled (that is, when the `open` prop is not set)."
      },
      {
        "name": "defaultTriggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the menu is associated with.\nThis is useful in conjunction with the `defaultOpen` prop to create an initially open menu."
      },
      {
        "name": "handle",
        "type": "MenuHandle<unknown>",
        "required": false,
        "description": "A handle to associate the menu with a trigger.\nIf specified, allows external triggers to control the menu's open state."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<unknown>",
        "required": false,
        "description": "The content of the menu.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => {\n  const [last, setLast] = useState(\"未选择\");\n  return (\n    <div className=\"flex items-center gap-3\">\n      <Menu>\n        <MenuTrigger render={<Button variant=\"tonal\" />}>更多操作</MenuTrigger>\n        <MenuContent>\n          <MenuItem onClick={() => setLast(\"重命名\")}>重命名</MenuItem>\n          <MenuItem onClick={() => setLast(\"复制链接\")}>复制链接</MenuItem>\n          <MenuSeparator />\n          <MenuItem onClick={() => setLast(\"删除\")}>删除</MenuItem>\n        </MenuContent>\n      </Menu>\n      <span className=\"text-body-sm text-content-secondary\">上次：{last}</span>\n    </div>\n  );\n};"
      },
      {
        "name": "Grouped",
        "code": "export const Grouped = () => (\n  <Menu>\n    <MenuTrigger render={<Button variant=\"outlined\" />}>项目设置</MenuTrigger>\n    <MenuContent>\n      <MenuGroup>\n        <MenuGroupLabel>常规</MenuGroupLabel>\n        <MenuItem>重命名</MenuItem>\n        <MenuItem>归档</MenuItem>\n      </MenuGroup>\n      <MenuSeparator />\n      <MenuGroup>\n        <MenuGroupLabel>危险操作</MenuGroupLabel>\n        <MenuItem>删除</MenuItem>\n      </MenuGroup>\n    </MenuContent>\n  </Menu>\n);"
      }
    ]
  },
  {
    "name": "Sidebar",
    "slug": "sidebar",
    "category": "Navigation",
    "status": "stable",
    "since": "0.9.0",
    "description": "覆盖式侧栏布局与导航原语：受控展开/收起、折叠图标栏交叉淡入、可拖拽与键盘调整宽度、滚动边缘渐隐，以及带渐隐标题、悬停滚动、操作层与行内重命名的会话行。",
    "meta": {
      "name": "Sidebar",
      "category": "Navigation",
      "status": "stable",
      "since": "0.9.0",
      "description": "覆盖式侧栏布局与导航原语：受控展开/收起、折叠图标栏交叉淡入、可拖拽与键盘调整宽度、滚动边缘渐隐，以及带渐隐标题、悬停滚动、操作层与行内重命名的会话行。",
      "whenToUse": "构建聊天或工作台侧栏：需要一个可收起的会话/导航栏、可调宽度的桌面边栏，以及可复用的会话行交互时。",
      "whenNotToUse": [
        {
          "case": "只是页面顶部或局部的横向标签导航",
          "useInstead": "Tabs"
        },
        {
          "case": "一次性的模态导航菜单",
          "useInstead": "Dialog 或 Menu"
        },
        {
          "case": "只需要一个普通纵向链接列表",
          "useInstead": "原生 nav + 链接"
        }
      ],
      "variants": {},
      "parts": {
        "SidebarPanel": "展开态侧栏的表面容器；也用于移动端导航 Dialog 内。",
        "SidebarHeader": "顶部品牌与操作行，默认高 56px、水平内边距 12px、目标间距 8px。",
        "SidebarList": "可滚动导航区域（nav），带 scroll-driven 顶部/底部渐隐；label 必填作为无障碍名称。",
        "SidebarItem": "单条会话/导航行：激活面、导航色到主文字色、超长标题右侧渐隐与悬停/聚焦 marquee、右侧操作层、双击/F2 行内重命名与焦点恢复。",
        "SidebarFooter": "底部操作区域，默认 padding 12px/8px/4px。",
        "SidebarRail": "收起态图标栏的内部纵向布局：顶部与底部两组操作，两端对齐。"
      },
      "states": {
        "open": "展开：面板可见并接收焦点/指针，折叠轨道隐藏且 inert；主内容按当前宽度右移。",
        "collapsed": "收起：面板隐藏且 inert，图标栏显示；主内容按 collapsedWidth 右移。",
        "resizing": "调整宽度：桌面端显示 16px 拖拽热区与跟随指针的细线高亮，禁止布局过渡；拖拽中 body 标记 bd-sidebar-resizing。",
        "editing": "行内重命名：行保持 40px 几何与 raised 背景，输入框无边框并整段选中；Enter/失焦提交，Escape 取消；Enter/Escape 后焦点回到行按钮。",
        "marquee": "长标题：静止时右侧渐隐；精细指针悬停或行聚焦时在 3–8 秒内线性循环滚动，reduced motion 下保持静止。",
        "reduced-motion": "展开/收起、行过渡、重命名和 marquee 位移全部移除；面板与图标栏直接切换。"
      },
      "limits": {
        "controlled": "open 与 width 均为受控值；组件不保存展开状态、宽度或持久化，overlay 布局的 transition 由 --bd-sidebar-edge 驱动。",
        "resize": "仅在 open、提供 resizeLabel 与 onWidthChange 时渲染分隔条；双击恢复 defaultWidth，Arrow 键 ±16px、Shift+Arrow ±32px，Home/End 到 min/max。",
        "overlay": "桌面端（≥48rem）侧栏绝对定位覆盖主内容，主内容通过 margin-left 使用同一宽度变量，配合 clip-path 揭示与外部 FLIP 动画；移动端隐藏桌面侧栏，改用 Dialog 包裹 SidebarPanel。",
        "pointer-events": "收起的面板与展开时的轨道均 inert 且不可点击；行操作层仅在 hover/focus-within 或粗指针下显示。",
        "rename": "editing 为受控状态；onRename 收到去空白后的非空标题，空值或 Escape 调用 onCancelRename，由调用方退出编辑态。",
        "marquee": "标题溢出由 ResizeObserver 实测；重复标题使用 aria-hidden，滚动距离为内容宽度 + 32px。",
        "persistence": "本地存储键、i18n 文案与侧栏业务内容由应用层负责；Sidebar 只提供结构与交互原语。"
      },
      "aliases": [
        "侧边栏",
        "app sidebar",
        "conversation sidebar",
        "sidebar rail"
      ],
      "replaces": [
        "手写绝对定位侧栏 + clip/flip 动画 + 自建 resize handle"
      ],
      "example": "<Sidebar open={open} width={width} resizeLabel=\"Resize sidebar\" panel={<SidebarPanel><SidebarHeader>…</SidebarHeader><SidebarList label=\"Conversations\"><ul><SidebarItem itemId=\"a\" title=\"Chat\" active onSelect={select} /></ul></SidebarList></SidebarPanel>} rail={<SidebarRail>…</SidebarRail>}>{children}</Sidebar>",
      "tokens": [
        "--surface-page",
        "--surface-default",
        "--surface-raised",
        "--content-primary",
        "--content-navigation",
        "--border-default",
        "--border-strong",
        "--focus-ring",
        "--motion-panel-duration",
        "--motion-panel-timing-function",
        "--motion-state-change-duration",
        "--motion-state-change-timing-function"
      ],
      "counterExample": "<Sidebar open width={w} panel={<SidebarPanel />} />（缺少 children 主内容时布局无法组成完整工作区）"
    },
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": true,
        "description": "Whether the expanded panel is open; controlled."
      },
      {
        "name": "width",
        "type": "number",
        "required": true,
        "description": "Current expanded sidebar width in pixels; controlled."
      },
      {
        "name": "collapsedWidth",
        "type": "number",
        "required": false,
        "defaultValue": "56",
        "description": "Width of the collapsed icon rail. Defaults to 56px."
      },
      {
        "name": "minWidth",
        "type": "number",
        "required": false,
        "defaultValue": "176",
        "description": "Minimum width reached by pointer and keyboard resizing. Defaults to 176px."
      },
      {
        "name": "maxWidth",
        "type": "number",
        "required": false,
        "defaultValue": "360",
        "description": "Maximum width reached by pointer and keyboard resizing. Defaults to 360px."
      },
      {
        "name": "defaultWidth",
        "type": "number",
        "required": false,
        "defaultValue": "272",
        "description": "Width restored by double-clicking the resize handle. Defaults to 272px."
      },
      {
        "name": "onWidthChange",
        "type": "((width: number) => void)",
        "required": false,
        "description": "Called on every resize step; the resize handle renders when provided with resizeLabel."
      },
      {
        "name": "onWidthCommit",
        "type": "((width: number) => void)",
        "required": false,
        "description": "Called when a drag finishes or a keyboard resize commits."
      },
      {
        "name": "resizeLabel",
        "type": "string",
        "required": false,
        "description": "Accessible name of the resize separator. Required to show the resize handle."
      },
      {
        "name": "panel",
        "type": "ReactNode",
        "required": true,
        "description": "Expanded panel content, usually a SidebarPanel composition."
      },
      {
        "name": "rail",
        "type": "ReactNode",
        "required": false,
        "description": "Collapsed rail content, usually a SidebarRail composition."
      },
      {
        "name": "children",
        "type": "ReactNode",
        "required": true,
        "description": "Main content shown beside the sidebar."
      },
      {
        "name": "mainClassName",
        "type": "string",
        "required": false,
        "description": "Extra classes merged onto the main content wrapper."
      }
    ],
    "demos": [
      {
        "name": "Collapsible",
        "code": "export const Collapsible = () => {\n  const [open, setOpen] = useState(true);\n  const [width, setWidth] = useState(232);\n  const [activeId, setActiveId] = useState(\"digest\");\n\n  return (\n    <div className=\"flex w-full max-w-2xl flex-col gap-2\">\n      <Sidebar\n        open={open}\n        width={width}\n        onWidthChange={setWidth}\n        resizeLabel=\"调整侧栏宽度\"\n        className=\"h-80 overflow-hidden rounded-lg border border-border-default\"\n        panel={\n          <SidebarPanel>\n            <SidebarHeader>\n              <span className=\"min-w-0 flex-1 truncate text-headline-md text-content-primary\">\n                工作区\n              </span>\n              <Button variant=\"ghost\" size=\"sm\" onClick={() => setOpen(false)}>\n                收起\n              </Button>\n            </SidebarHeader>\n            <div className=\"px-3 pb-1\">\n              <Button\n                variant=\"ghost\"\n                size=\"sm\"\n                className=\"h-10 w-full justify-start px-2 text-body-md text-content-navigation hover:text-content-primary\"\n              >\n                新聊天\n              </Button>\n            </div>\n            <SidebarList label=\"对话\">\n              <p className=\"px-3 pb-1 pt-3 text-body-sm text-content-navigation\">最近</p>\n              <ul className=\"flex flex-col gap-0.5\">\n                {CONVERSATIONS.map((conversation) => (\n                  <SidebarItem\n                    key={conversation.id}\n                    itemId={conversation.id}\n                    title={conversation.title}\n                    active={conversation.id === activeId}\n                    onSelect={() => setActiveId(conversation.id)}\n                  />\n                ))}\n              </ul>\n            </SidebarList>\n            <SidebarFooter>\n              <p className=\"px-2 text-body-sm text-content-navigation\">本地演示</p>\n            </SidebarFooter>\n          </SidebarPanel>\n        }\n        rail={\n          <SidebarRail>\n            <Button\n              variant=\"ghost\"\n              size=\"sm\"\n              className=\"size-10 p-0\"\n              aria-label=\"展开侧栏\"\n              onClick={() => setOpen(true)}\n            >\n              »\n            </Button>\n          </SidebarRail>\n        }\n      >\n        <div className=\"flex h-full items-center justify-center p-6 text-body-sm text-content-secondary\">\n          主内容区域\n        </div>\n      </Sidebar>\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        {open ? `展开，宽度 ${width}px` : \"已收起为图标栏\"}\n      </p>\n    </div>\n  );\n};"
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
      "example": "<Tabs defaultValue=\"daily\" variant=\"filled\"><TabsList><TabsTrigger value=\"daily\">日常</TabsTrigger></TabsList><TabsContent value=\"daily\">…</TabsContent></Tabs>",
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
      "counterExample": "<TabsTrigger value=\"/settings\">设置</TabsTrigger>",
      "parts": {
        "TabsList": "标签列表容器；承载 variant 外观。",
        "TabsTrigger": "标签控件；选中对应面板并参与 roving tabindex。",
        "TabsContent": "与对应标签值关联的面板。",
        "TabsIndicator": "列表内可选的激活指示器。"
      }
    },
    "props": [
      {
        "name": "className",
        "type": "string | ((state: TabsRootState) => string)",
        "required": false,
        "description": "CSS class applied to the element, or a function that\nreturns a class based on the component's state."
      },
      {
        "name": "defaultValue",
        "type": "any",
        "required": false,
        "defaultValue": "0",
        "description": "The default value. Use when the component is not controlled.\nWhen the value is `null`, no Tab will be active."
      },
      {
        "name": "style",
        "type": "CSSProperties | ((state: TabsRootState) => CSSProperties)",
        "required": false,
        "description": "Style applied to the element, or a function that\nreturns a style object based on the component's state."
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
        "type": "((value: any, eventDetails: TabsRootChangeEventDetails) => void)",
        "required": false,
        "description": "Callback invoked when new value is being set.\n\nThe event `reason` is `'none'` for user-initiated changes, such as a click\nor keyboard navigation; `'initial'` for the first automatic selection or\nfallback in uncontrolled roots when `defaultValue` is omitted or\n`undefined`, including when the implicit initial value is disabled or\nmissing; `'disabled'` for automatic fallback when the selected tab becomes\ndisabled in uncontrolled roots; or `'missing'` for automatic fallback when\nthe selected tab is removed, or when an explicit `defaultValue` never\nmatches a mounted tab in uncontrolled roots.\n\nFor automatic changes, the selected value can be `null` when no enabled Tab\nis available as a fallback.\n\nAutomatic changes cannot be canceled; calling `eventDetails.cancel()` for\n`'initial'`, `'disabled'`, or `'missing'` has no effect."
      },
      {
        "name": "render",
        "type": "ReactElement<unknown, string | JSXElementConstructor<any>> | ComponentRenderFn<HTMLProps, TabsRootState>",
        "required": false,
        "description": "Allows you to replace the component's HTML element\nwith a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render."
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
        "code": "export const Filled = () => (\n  <Tabs defaultValue=\"daily\" variant=\"filled\">\n    <TabsList>\n      <TabsTrigger value=\"daily\">日常工作</TabsTrigger>\n      <TabsTrigger value=\"weekly\">周报月报</TabsTrigger>\n    </TabsList>\n    <TabsContent value=\"daily\">今天有三个待办，两个已完成。</TabsContent>\n    <TabsContent value=\"weekly\">本周完成 12 项，较上周多 3 项。</TabsContent>\n  </Tabs>\n);"
      },
      {
        "name": "Underlined",
        "code": "export const Underlined = () => (\n  <Tabs defaultValue=\"overview\" variant=\"underlined\">\n    <TabsList>\n      <TabsTrigger value=\"overview\">概览</TabsTrigger>\n      <TabsTrigger value=\"members\">成员</TabsTrigger>\n      <TabsTrigger value=\"settings\">设置</TabsTrigger>\n    </TabsList>\n    <TabsContent value=\"overview\">项目概览。</TabsContent>\n    <TabsContent value=\"members\">成员列表。</TabsContent>\n    <TabsContent value=\"settings\">项目设置。</TabsContent>\n  </Tabs>\n);"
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
        "DialogTrigger": "打开对话框的控件，支持 render。",
        "DialogBackdrop": "遮罩层，渲染在对话框内容后方。",
        "DialogContent": "Portal + Backdrop + Popup 的组合。",
        "DialogTitle": "必填标题，成为对话框的无障碍名称。",
        "DialogDescription": "说明文字，关联为 aria-describedby。",
        "DialogClose": "关闭控件，支持 render。",
        "DialogFooter": "底部动作区。"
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
      "example": "<Dialog><DialogTrigger render={<Button />}>删除</DialogTrigger><DialogContent><DialogTitle>确认删除？</DialogTitle></DialogContent></Dialog>",
      "tokens": [
        "--scrim",
        "--surface-default",
        "--border-default",
        "--elevation-overlay-shadow",
        "--focus-ring"
      ],
      "counterExample": "<DialogContent>此操作不可撤销。</DialogContent>"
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
        "description": "Determines if the dialog enters a modal state when open.\n- `true`: user interaction is limited to just the dialog: focus is trapped, document page scroll is locked, and pointer interactions on outside elements are disabled.\n- `false`: user interaction with the rest of the document is allowed.\n- `'trap-focus'`: focus is trapped inside the dialog, but document page scroll is not locked and pointer interactions outside of it remain enabled.\n\nWhen `modal` is `true` or `'trap-focus'`, render `<Dialog.Close>` inside `<Dialog.Popup>` so\ntouch screen readers can escape the popup."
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
        "description": "Whether to prevent the dialog from closing on outside presses.\nFor non-modal dialogs, this also prevents the dialog from closing when focus moves outside of it."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<DialogRootActions | null>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: Ends the closing phase of the dialog after an externally controlled closing animation finishes.\nCall `preventUnmountOnClose()` in `onOpenChange` first, otherwise the dialog completes closing on its own.\nWhether it leaves the DOM is decided by `keepMounted` on the portal.\n- `close`: Closes the dialog imperatively when called."
      },
      {
        "name": "handle",
        "type": "DialogHandle<unknown>",
        "required": false,
        "description": "A handle to associate the dialog with a trigger.\nIf specified, allows external triggers to control the dialog's open state.\nCan be created with the Dialog.createHandle() method."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<unknown>",
        "required": false,
        "description": "The content of the dialog.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the dialog is associated with.\nThis is useful in conjunction with the `open` prop to create a controlled dialog.\nThere's no need to specify this prop when the dialog is uncontrolled (that is, when the `open` prop is not set)."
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
        "code": "export const Basic = () => (\n  <Dialog>\n    <DialogTrigger render={<Button variant=\"tonal\" />}>打开对话框</DialogTrigger>\n    <DialogContent>\n      <DialogTitle>关于 bdesign</DialogTitle>\n      <DialogDescription>\n        bdesign 把 token、组件契约和文档放在同一个仓库里，并用一条命令验证它们没有漂移。\n      </DialogDescription>\n      <DialogFooter>\n        <DialogClose render={<Button variant=\"text\" />}>关闭</DialogClose>\n      </DialogFooter>\n    </DialogContent>\n  </Dialog>\n);"
      },
      {
        "name": "Destructive",
        "code": "export const Destructive = () => (\n  <Dialog>\n    <DialogTrigger render={<Button variant=\"text\" />}>删除项目</DialogTrigger>\n    <DialogContent>\n      <DialogTitle>确认删除？</DialogTitle>\n      <DialogDescription>此操作不可撤销，项目内的任务会一并删除。</DialogDescription>\n      <DialogFooter>\n        <DialogClose render={<Button variant=\"text\" />}>取消</DialogClose>\n        <Button variant=\"filled\">删除</Button>\n      </DialogFooter>\n    </DialogContent>\n  </Dialog>\n);"
      }
    ]
  },
  {
    "name": "HoverCard",
    "slug": "hover-card",
    "category": "Overlays",
    "status": "stable",
    "since": "0.4.0",
    "description": "悬停、聚焦或点击触发器时出现的浮动卡片：可承载链接、按钮或选项组，支持键盘进入、Escape 与焦点离开关闭。根组件管理 open / defaultOpen / onOpenChange 以及触发器与卡片之间的焦点交接。",
    "meta": {
      "name": "HoverCard",
      "category": "Overlays",
      "status": "stable",
      "since": "0.4.0",
      "description": "悬停、聚焦或点击触发器时出现的浮动卡片：可承载链接、按钮或选项组，支持键盘进入、Escape 与焦点离开关闭。根组件管理 open / defaultOpen / onOpenChange 以及触发器与卡片之间的焦点交接。",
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
        "HoverCardTrigger": "默认渲染 button 的触发器，支持 render、delay、closeDelay；暴露 aria-expanded 与打开时的 aria-controls。",
        "HoverCardContent": "Portal + Positioner + Popup；接受 side、align、sideOffset、alignOffset、collisionPadding 与 className。"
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
      "example": "<HoverCard><HoverCardTrigger render={<Button />}>查看定义</HoverCardTrigger><HoverCardContent><Text size=\"body-sm\">悬停或聚焦触发器时显示。</Text></HoverCardContent></HoverCard>",
      "counterExample": "<HoverCard><HoverCardTrigger><a>查看定义</a></HoverCardTrigger><HoverCardContent role=\"tooltip\"><button>操作</button></HoverCardContent></HoverCard>",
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
        "type": "RefObject<PreviewCardRootActions | null>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: Ends the closing phase of the preview card after an externally controlled closing animation finishes.\nCall `preventUnmountOnClose()` in `onOpenChange` first, otherwise the preview card completes closing on its own.\nWhether it leaves the DOM is decided by `keepMounted` on the portal.\n- `close`: Closes the preview card imperatively when called."
      },
      {
        "name": "handle",
        "type": "PreviewCardHandle<unknown>",
        "required": false,
        "description": "A handle to associate the preview card with a trigger.\nIf specified, allows external triggers to control the card's open state.\nCan be created with the PreviewCard.createHandle() method."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<unknown>",
        "required": false,
        "description": "The content of the preview card.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the preview card is associated with.\nThis is useful in conjunction with the `open` prop to create a controlled preview card.\nThere's no need to specify this prop when the preview card is uncontrolled (that is, when the `open` prop is not set)."
      },
      {
        "name": "defaultTriggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the preview card is associated with.\nThis is useful in conjunction with the `defaultOpen` prop to create an initially open preview card."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <div className=\"flex items-center gap-3\">\n    <HoverCard>\n      <HoverCardTrigger render={<Button variant=\"outlined\" />}>查看定义</HoverCardTrigger>\n      <HoverCardContent className=\"w-72 p-3\">\n        <p className=\"text-label-sm text-content-primary\">HoverCard</p>\n        <p className=\"mt-1 text-body-sm text-content-secondary\">\n          悬停或聚焦触发器时显示补充信息；指针可以移入卡片继续阅读或操作其中的链接与按钮。\n        </p>\n      </HoverCardContent>\n    </HoverCard>\n    <span className=\"text-body-sm text-content-secondary\">悬停或聚焦查看定义</span>\n  </div>\n);"
      },
      {
        "name": "Interactive",
        "code": "export const Interactive = () => {\n  const [follows, setFollows] = useState(0);\n  return (\n    <div className=\"flex items-center gap-3\">\n      <HoverCard>\n        <HoverCardTrigger render={<Button variant=\"tonal\" />}>查看贡献者</HoverCardTrigger>\n        <HoverCardContent side=\"bottom\" align=\"start\" sideOffset={8} className=\"w-72 p-3\">\n          <p className=\"text-label-sm text-content-primary\">wrenfield</p>\n          <p className=\"mt-1 text-body-sm text-content-secondary\">\n            维护 bdesign 的 token 管线和文档站，最近提交了 12 个组件。\n          </p>\n          <Button\n            variant=\"text\"\n            size=\"sm\"\n            className=\"mt-2\"\n            onClick={() => setFollows((count) => count + 1)}\n          >\n            关注（{follows}）\n          </Button>\n        </HoverCardContent>\n      </HoverCard>\n      <span className=\"text-body-sm text-content-secondary\">已关注 {follows} 次</span>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "ProgressiveBlur",
    "slug": "progressive-blur",
    "category": "Overlays",
    "status": "stable",
    "since": "0.9.0",
    "description": "贴边的渐进模糊层：五层按 0.5px→8px 递增的 backdrop-filter 带与一层页面色 scrim 叠加，让滚动内容在头部或底部边缘逐渐柔化而不是被硬线裁断。",
    "meta": {
      "name": "ProgressiveBlur",
      "category": "Overlays",
      "status": "stable",
      "since": "0.9.0",
      "description": "贴边的渐进模糊层：五层按 0.5px→8px 递增的 backdrop-filter 带与一层页面色 scrim 叠加，让滚动内容在头部或底部边缘逐渐柔化而不是被硬线裁断。",
      "whenToUse": "把半透明或浮动的 header / footer 叠在可滚动内容上，希望内容从边缘柔和淡出时；滚动容器内使用 placement=\"sticky\"，浮层停在滚动条槽之前。",
      "whenNotToUse": [
        {
          "case": "需要真正遮住内容、阻止内容出现在区域下方",
          "useInstead": "不透明表面（surface.page）或 ComposerLane 的底部条带"
        },
        {
          "case": "一次性的元素入场或淡入效果",
          "useInstead": "opacity / blur-in 的动效"
        }
      ],
      "variants": {},
      "states": {
        "top": "默认：从顶部边缘向下淡出，高度 5.5rem，适合滚动到 header 下方。",
        "bottom": "从底部边缘向上淡出，适合固定 footer 或底部操作区。",
        "overlay": "默认 placement：绝对定位在最近的定位祖先内（inset-inline: 0），适合浮在滚动容器之上的独立浮层；与滚动容器同宽时会连同右缘的原生滚动条一起盖住。",
        "sticky": "placement=\"sticky\"：作为滚动容器的内容子元素留在正常流（top 边为首个子元素、bottom 边为末个子元素），吸在 scrollport 边缘并用负 block margin 抵消自身高度；包含块是滚动容器的内容盒，横向停在滚动条槽之前，不会遮住或模糊原生滚动条。",
        "reduced-motion": "静态视觉层，不包含动画；reduced motion 下保持不变。"
      },
      "limits": {
        "parent": "overlay 需要放在 position: relative（或其他定位上下文）的容器内，组件自身 position: absolute、inset-inline: 0，并默认固定在 top 0（或 bottom 0）。sticky 需要放在滚动容器（overflow-y: auto/scroll）内并处于块级流；父级不要使用 flex/grid gap，否则负 margin 无法抵消间距。sticky 的吸附边相对滚动容器的内容盒，滚动容器自身有 padding 时用 className 负偏移贴到滚动口（模板 p-2 配 -top-2）。",
        "layers": "固定五层 0.5 / 1 / 2 / 4 / 8px 模糊与 100 / 88 / 68 / 48 / 30% 的渐隐终点；每层用 mask-image 线性渐隐到 transparent。",
        "scrim": "scrim 使用 surface.page：0% 不透明、38% 混合 72% 不透明、100% 透明；不跟随主题以外的背景色。",
        "pointer": "aria-hidden 且 pointer-events: none，不会拦截下方内容的点击或悬停。",
        "decorative": "纯装饰；需要文字对比时由上方 header 自身的表面或文字承担。",
        "scrollbar": "sticky 的包含块是滚动容器的内容盒，原生滚动条（classic 与 overlay）保持完整可见；不要改为给滚动容器加 mask-image（会连带渐隐滚动条），也不要用兄弟浮层按滚动条宽度裁剪。",
        "overlay": "覆盖式 header 的正文顶部安全距离由滚动区顶部 padding 与内容列顶部 padding 组成（模板中 8 + 64 = 72px）；顶部 5.5rem（88px）模糊层只负责柔化穿过的内容，不代替间距，也不得让跳转目标落入 header 下。"
      },
      "aliases": [
        "渐进模糊",
        "progressive blur",
        "scroll edge blur",
        "top fade"
      ],
      "replaces": [
        "手写多层 backdrop-filter + mask 的顶部模糊"
      ],
      "example": "<div className=\"h-64 overflow-y-auto\"><ProgressiveBlur placement=\"sticky\" /><div className=\"p-4 pt-16\">…</div></div>",
      "tokens": [
        "--surface-page"
      ],
      "counterExample": "<div className=\"relative\"><div className=\"overflow-y-auto\">…</div><ProgressiveBlur /></div>（兄弟浮层横跨滚动容器全宽，会盖住并模糊右侧原生滚动条；把浮层放进滚动容器并改用 placement=\"sticky\"）"
    },
    "props": [
      {
        "name": "edge",
        "type": "undefined | \"top\" | \"bottom\"",
        "required": false,
        "defaultValue": "top",
        "description": "Which edge of the container receives the blur. Defaults to \"top\"."
      },
      {
        "name": "placement",
        "type": "undefined | \"overlay\" | \"sticky\"",
        "required": false,
        "defaultValue": "overlay",
        "description": "`\"overlay\"` (default) positions the layer absolutely inside a positioned\ncontainer. `\"sticky\"` keeps it in a scroll container's flow as a sticky\nchild (first child for a top edge, last child for a bottom edge): it pins\nto the scrollport edge, cancels its own height with a negative block margin\nand stops at the scroller's content box, so the native scrollbar stays\nuncovered."
      }
    ],
    "demos": [
      {
        "name": "ScrollingEdge",
        "code": "export const ScrollingEdge = () => {\n  const [edge, setEdge] = useState<\"top\" | \"bottom\">(\"top\");\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-3\">\n      <div className=\"flex gap-2\">\n        <Button\n          variant={edge === \"top\" ? \"tonal\" : \"ghost\"}\n          size=\"sm\"\n          aria-pressed={edge === \"top\"}\n          onClick={() => setEdge(\"top\")}\n        >\n          顶部模糊\n        </Button>\n        <Button\n          variant={edge === \"bottom\" ? \"tonal\" : \"ghost\"}\n          size=\"sm\"\n          aria-pressed={edge === \"bottom\"}\n          onClick={() => setEdge(\"bottom\")}\n        >\n          底部模糊\n        </Button>\n      </div>\n      <div className=\"h-52 overflow-hidden rounded-lg border border-border-default bg-surface-default\">\n        <div className=\"h-full overflow-y-auto text-body-md text-content-primary\">\n          {edge === \"top\" ? <ProgressiveBlur edge=\"top\" placement=\"sticky\" /> : null}\n          <div className=\"flex flex-col gap-3 px-4 pt-16 pb-16\">\n            {LINES.map((line) => (\n              <p key={line}>{line}</p>\n            ))}\n          </div>\n          {edge === \"bottom\" ? <ProgressiveBlur edge=\"bottom\" placement=\"sticky\" /> : null}\n        </div>\n      </div>\n    </div>\n  );\n};"
      }
    ]
  },
  {
    "name": "Tooltip",
    "slug": "tooltip",
    "category": "Overlays",
    "status": "stable",
    "since": "0.9.0",
    "description": "指针悬停或键盘聚焦触发器时出现的简短文字提示：不抢焦点，Escape 可关闭，用于解释只有图标的动作或简写控件。",
    "meta": {
      "name": "Tooltip",
      "category": "Overlays",
      "status": "stable",
      "since": "0.9.0",
      "description": "指针悬停或键盘聚焦触发器时出现的简短文字提示：不抢焦点，Escape 可关闭，用于解释只有图标的动作或简写控件。",
      "whenToUse": "为图标按钮、工具栏动作或简写控件补充简短说明，同时触发器本身已有可访问名称时。",
      "whenNotToUse": [
        {
          "case": "需要承载链接、按钮等可交互内容",
          "useInstead": "HoverCard"
        },
        {
          "case": "用户需要确认、填写信息或完成打断式任务",
          "useInstead": "Dialog"
        },
        {
          "case": "需要针对对象的一组命令",
          "useInstead": "Menu"
        },
        {
          "case": "说明是用户必须阅读的主要信息",
          "useInstead": "Field 的帮助文字或正文"
        }
      ],
      "variants": {},
      "states": {
        "closed": "默认状态，提示不挂载；触发器不带 aria-describedby。",
        "hover-open": "指针在触发器上停留 delay 毫秒后打开；移入提示本身保持打开，离开后经 closeDelay 关闭。",
        "focus-open": "键盘聚焦触发器后打开，不抢焦点；Escape 关闭后焦点留在触发器。",
        "reduced-motion": "只过渡 opacity 与 scale；prefers-reduced-motion 下立即显示与消失。"
      },
      "parts": {
        "TooltipTrigger": "默认渲染 button 的触发器，支持 render、delay、closeDelay；打开时把 aria-describedby 指向提示 id，不改变触发器可访问名称。",
        "TooltipContent": "Portal + Positioner + Popup；role=tooltip，接受 side、align、sideOffset、alignOffset、collisionPadding 与 className。",
        "TooltipProvider": "可选分组；相邻 Tooltip 共享打开延迟，一个打开后移到相邻触发器可立即显示。"
      },
      "limits": {
        "content": "只放纯文字或简短说明，不放可聚焦控件；需要交互内容时用 HoverCard。",
        "name": "提示是补充描述，不替代触发器的可访问名称；触发器必须自带 aria-label 或可见文字。",
        "delay": "默认打开延迟 500ms、关闭延迟 0ms；工具栏可放进 TooltipProvider 共享节奏。",
        "keyboard": "hover 与键盘 focus 都可打开，Escape 关闭且不移动焦点；触屏没有 hover，关键信息不要只放提示里。",
        "portal": "Portal 到 document.body；提示通过触发器的 aria-describedby 关联，打开时才挂载。"
      },
      "aliases": [
        "提示",
        "提示气泡",
        "hint",
        "icon tooltip"
      ],
      "replaces": [
        "title 属性原生提示",
        "手写 hover label"
      ],
      "example": "<Tooltip><TooltipTrigger render={<IconButton label=\"复制\" />}>…</TooltipTrigger><TooltipContent>复制</TooltipContent></Tooltip>",
      "counterExample": "<Tooltip><TooltipTrigger><button /></TooltipTrigger><TooltipContent><Button>打开设置</Button></TooltipContent></Tooltip>（提示内不放可交互控件，触发器也需要自己的可访问名称）",
      "tokens": [
        "--content-primary",
        "--surface-default",
        "--rounded-md",
        "--text-label-sm",
        "--elevation-overlay-shadow",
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
        "description": "Whether the tooltip is initially open.\n\nTo render a controlled tooltip, use the `open` prop instead."
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "description": "Whether the tooltip is currently open."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean, eventDetails: TooltipRootChangeEventDetails) => void)",
        "required": false,
        "description": "Event handler called when the tooltip is opened or closed."
      },
      {
        "name": "onOpenChangeComplete",
        "type": "((open: boolean) => void)",
        "required": false,
        "description": "Event handler called after any animations complete when the tooltip is opened or closed."
      },
      {
        "name": "disableHoverablePopup",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the tooltip contents can be hovered without closing the tooltip."
      },
      {
        "name": "trackCursorAxis",
        "type": "undefined | \"none\" | \"x\" | \"y\" | \"both\"",
        "required": false,
        "defaultValue": "'none'",
        "description": "Determines which axis the tooltip should track the cursor on."
      },
      {
        "name": "actionsRef",
        "type": "RefObject<TooltipRootActions | null>",
        "required": false,
        "description": "A ref to imperative actions.\n- `unmount`: Ends the closing phase of the tooltip after an externally controlled closing animation finishes.\nCall `preventUnmountOnClose()` in `onOpenChange` first, otherwise the tooltip completes closing on its own.\nWhether it leaves the DOM is decided by `keepMounted` on the portal.\n- `close`: Closes the tooltip imperatively when called."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "defaultValue": "false",
        "description": "Whether the tooltip is disabled."
      },
      {
        "name": "handle",
        "type": "TooltipHandle<unknown>",
        "required": false,
        "description": "A handle to associate the tooltip with a trigger.\nIf specified, allows external triggers to control the tooltip's open state.\nCan be created with the Tooltip.createHandle() method."
      },
      {
        "name": "children",
        "type": "ReactNode | PayloadChildRenderFunction<unknown>",
        "required": false,
        "description": "The content of the tooltip.\nThis can be a regular React node or a render function that receives the `payload` of the active trigger."
      },
      {
        "name": "triggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the tooltip is associated with.\nThis is useful in conjunction with the `open` prop to create a controlled tooltip.\nThere's no need to specify this prop when the tooltip is uncontrolled (that is, when the `open` prop is not set)."
      },
      {
        "name": "defaultTriggerId",
        "type": "string",
        "required": false,
        "description": "ID of the trigger that the tooltip is associated with.\nThis is useful in conjunction with the `defaultOpen` prop to create an initially open tooltip."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <div className=\"flex items-center gap-3\">\n    <Tooltip>\n      <TooltipTrigger render={<IconButton label=\"复制\" variant=\"ghost\" size=\"sm\" />}>\n        <CopyIcon />\n      </TooltipTrigger>\n      <TooltipContent>复制</TooltipContent>\n    </Tooltip>\n    <span className=\"text-body-sm text-content-secondary\">悬停或聚焦图标查看提示</span>\n  </div>\n);"
      },
      {
        "name": "Group",
        "code": "export const Group = () => (\n  <TooltipProvider>\n    <div className=\"flex items-center gap-1\">\n      <Tooltip>\n        <TooltipTrigger render={<IconButton label=\"复制\" variant=\"ghost\" size=\"sm\" />}>\n          <CopyIcon />\n        </TooltipTrigger>\n        <TooltipContent>复制</TooltipContent>\n      </Tooltip>\n      <Tooltip>\n        <TooltipTrigger render={<IconButton label=\"重新生成\" variant=\"ghost\" size=\"sm\" />}>\n          <RefreshIcon />\n        </TooltipTrigger>\n        <TooltipContent>重新生成</TooltipContent>\n      </Tooltip>\n    </div>\n  </TooltipProvider>\n);"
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
          "useInstead": "StatusIndicator（状态词 + spin / typing dots）"
        },
        {
          "case": "只是占位布局",
          "useInstead": "Skeleton"
        },
        {
          "case": "需要步骤而不是百分比",
          "useInstead": "ToolTimeline"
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
      "counterExample": "<Progress value={null} label=\"Loading\" />（不确定进度用 StatusIndicator）",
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
          "useInstead": "StatusIndicator（状态词 + typing dots / shimmer）"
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
        "type": "undefined | \"circle\" | \"text\" | \"block\"",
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
        "code": "export const Composition = () => (\n  <SkeletonPlayback>\n    <div className=\"flex w-full flex-col gap-3\">\n      <div className=\"flex items-center gap-3\">\n        <Skeleton variant=\"circle\" className=\"size-10\" />\n        <div className=\"flex flex-1 flex-col gap-2\">\n          <Skeleton variant=\"text\" className=\"w-2/5\" />\n          <Skeleton variant=\"text\" className=\"w-1/4\" />\n        </div>\n      </div>\n      <Skeleton variant=\"block\" className=\"h-16\" />\n      <Skeleton variant=\"text\" className=\"w-full\" />\n      <Skeleton variant=\"text\" className=\"w-3/4\" />\n    </div>\n  </SkeletonPlayback>\n);"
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
        "ToastProvider": "放在应用根部；包含 viewport 与 live region。",
        "useToast": "返回 add / close / update / promise。",
        "ToastAction": "可选的操作按钮。"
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
      "example": "<ToastProvider><App /></ToastProvider>；const toast = useToast(); toast.add({ title: \"已保存\" })",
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
        "defaultValue": "5000",
        "description": "Default auto-dismiss delay in ms. 0 keeps the toast until closed."
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "defaultValue": "3",
        "description": "Maximum number of toasts shown at once. Adding another closes the oldest toast; replaced\ntoasts still run their `onClose` and `onRemove` callbacks, and a changed value applies on the\nnext toast added or closed."
      }
    ],
    "demos": [
      {
        "name": "Basic",
        "code": "export const Basic = () => (\n  <ToastProvider>\n    <ToastTrigger />\n  </ToastProvider>\n);"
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
      "segmented-control",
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
      "artifact-panel",
      "bubble",
      "chat",
      "checkpoint",
      "code-block",
      "composer-lane",
      "confirmation",
      "context",
      "diff",
      "file-tree",
      "inline-citation",
      "markdown",
      "message",
      "message-rail",
      "message-scroller",
      "model-selector",
      "permission-mode",
      "plan",
      "prompt-input",
      "questionnaire",
      "reasoning",
      "sources",
      "stack-trace",
      "status-indicator",
      "streaming-text",
      "subagent",
      "suggestion",
      "task",
      "terminal",
      "test-results",
      "tool-call",
      "tool-timeline",
      "trace",
      "work-log"
    ]
  },
  {
    "name": "Navigation",
    "components": [
      "menu",
      "sidebar",
      "tabs"
    ]
  },
  {
    "name": "Overlays",
    "components": [
      "dialog",
      "hover-card",
      "progressive-blur",
      "tooltip"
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
