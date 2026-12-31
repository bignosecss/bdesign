import type { Locale } from "../i18n/messages";
import type { AssistantMeta, ToolActivity } from "../model/types";
import type { MarkdownCitation, SourceItem } from "@pterosaurscannotfly/bdesign-react";

export type ReplyTopic = "research" | "code" | "math" | "diagram" | "greeting";

export type MockReply = {
  text: string;
  reasoningSteps?: string[];
  tools?: ToolActivity[];
  sources?: SourceItem[];
};

export function topicForPrompt(prompt: string): ReplyTopic {
  const normalized = prompt.trim().toLowerCase();
  if (["hi", "hello", "hey", "你好", "您好", "嗨"].some((word) => normalized.startsWith(word))) {
    return "greeting";
  }
  if (/(integral|formula|math|equation|gaussian|积分|公式|数学|方程)/.test(normalized)) {
    return "math";
  }
  if (/(flowchart|diagram|mermaid|pipeline|流程|图表)/.test(normalized)) {
    return "diagram";
  }
  if (/(code|react|component|composer|typescript|代码|组件|实现)/.test(normalized)) {
    return "code";
  }
  return "research";
}

function citationsFor(
  sources: SourceItem[],
  locale: Locale,
): Record<string, MarkdownCitation> | undefined {
  if (sources.length === 0) return undefined;
  const prefix = locale === "zh-CN" ? "来源" : "Source";
  return Object.fromEntries(
    sources.map((source, index) => [
      source.id,
      {
        label:
          locale === "zh-CN"
            ? `${prefix} ${index + 1}：${source.domain}`
            : `${prefix} ${index + 1}: ${source.domain}`,
        domain: source.domain,
        title: source.title,
      },
    ]),
  );
}

function buildResearch(locale: Locale): MockReply {
  if (locale === "zh-CN") {
    return {
      reasoningSteps: ["先收集本周调研记录里最强的信号。", "对照指标表核实每个结论，再整理摘要。"],
      tools: [
        {
          id: "search",
          title: "搜索调研记录",
          detail: "12 条记录命中“新手引导”和“留存”。",
        },
        {
          id: "metrics",
          title: "查询指标",
          detail: "留存率 +4.2%，引导完成率 +7.8%。",
        },
      ],
      sources: [
        {
          id: "digest",
          title: "每周调研摘要：引导与留存",
          domain: "research.example.com",
          href: "https://example.com/research/digest",
        },
        {
          id: "metrics",
          title: "第三季度激活指标",
          domain: "metrics.example.com",
          href: "https://example.com/metrics/activation",
        },
      ],
      text: [
        "## 本周调研摘要",
        "",
        "缩短设置流程后，留存率提升了 **4.2%**，引导完成率上升了 **7.8%**[1](citation:digest)。最强的信号来自在同一次会话内完成设置流程的团队[2](citation:metrics)。",
        "",
        "### 下一步",
        "",
        "- 把三步设置流程推广到所有新工作区。",
        "- 回访五个跳过检查清单的团队。",
        "- 等设置数据稳定后，再调整空状态文案。",
        "",
        "| 信号 | 变化 | 置信度 |",
        "| --- | --- | --- |",
        "| 留存率 | +4.2% | 高 |",
        "| 引导完成率 | +7.8% | 高 |",
        "",
        "可以先用一个开关做灰度发布：",
        "",
        "```ts",
        'const rollout = { steps: ["workspace", "model", "invite"], enabled: true };',
        "```",
      ].join("\n"),
    };
  }
  return {
    reasoningSteps: [
      "Collect the strongest signals from this week's research notes.",
      "Check each claim against the metrics table before summarising.",
    ],
    tools: [
      {
        id: "search",
        title: "Searched research notes",
        detail: "12 notes matched “onboarding” and “retention”.",
      },
      {
        id: "metrics",
        title: "Queried metrics",
        detail: "Retention +4.2%, onboarding completion +7.8%.",
      },
    ],
    sources: [
      {
        id: "digest",
        title: "Weekly research digest — onboarding and retention",
        domain: "research.example.com",
        href: "https://example.com/research/digest",
      },
      {
        id: "metrics",
        title: "Q3 activation metrics",
        domain: "metrics.example.com",
        href: "https://example.com/metrics/activation",
      },
    ],
    text: [
      "## Weekly research digest",
      "",
      "Retention improved by **4.2%** and onboarding completion rose **7.8%** after the setup flow was shortened[1](citation:digest). The strongest signal came from teams that finished setup in a single session[2](citation:metrics).",
      "",
      "### Next steps",
      "",
      "- Roll the three-step setup out to every new workspace.",
      "- Interview five teams that skipped the checklist.",
      "- Revisit the empty-state copy once setup data settles.",
      "",
      "| Signal | Change | Confidence |",
      "| --- | --- | --- |",
      "| Retention | +4.2% | High |",
      "| Onboarding completion | +7.8% | High |",
      "",
      "A quick rollout flag to start with:",
      "",
      "```ts",
      'const rollout = { steps: ["workspace", "model", "invite"], enabled: true };',
      "```",
    ].join("\n"),
  };
}

function buildCode(locale: Locale): MockReply {
  const sources: SourceItem[] = [
    {
      id: "prompt-input",
      title: locale === "zh-CN" ? "PromptInput 组件文档" : "PromptInput component documentation",
      domain: "bdesign.bignose.xyz",
      href: "https://bdesign.bignose.xyz/docs/components/prompt-input/",
    },
  ];
  const code = [
    "```tsx",
    'import { ModelSelector, PromptInput } from "@pterosaurscannotfly/bdesign-react";',
    "",
    "export function Composer({ value, onChange, model, models, onModelChange, onSend }) {",
    "  return (",
    "    <PromptInput",
    '      label="Message"',
    "      value={value}",
    "      onValueChange={onChange}",
    "      onSubmit={onSend}",
    "      toolbarEnd={",
    "        <ModelSelector",
    '          label="Model"',
    "          models={models}",
    "          model={model}",
    "          onModelChange={onModelChange}",
    "        />",
    "      }",
    "    />",
    "  );",
    "}",
    "```",
  ];
  if (locale === "zh-CN") {
    return {
      reasoningSteps: [
        "复用 PromptInput 的受控 value 与提交约定。",
        "把模型选择器放进 toolbarEnd 插槽，保持单层外壳。",
      ],
      tools: [
        {
          id: "props",
          title: "读取 PromptInput 属性",
          detail: "确认受控 value、onSubmit、onStop 与 toolbarEnd 插槽。",
        },
      ],
      sources,
      text: [
        "## 输入区组件草图",
        "",
        "用 `PromptInput` 组合模型选择器，草稿保持受控：",
        "",
        ...code,
        "",
        "- Enter 发送，Shift+Enter 换行。",
        '- 生成中传入 `state="generating"` 与 `onStop`。',
      ].join("\n"),
    };
  }
  return {
    reasoningSteps: [
      "Reuse PromptInput's controlled value and submit contract.",
      "Keep the model picker in the toolbarEnd slot so the shell stays single-layer.",
    ],
    tools: [
      {
        id: "props",
        title: "Read PromptInput props",
        detail: "Confirmed the controlled value, onSubmit, onStop and toolbarEnd slots.",
      },
    ],
    sources,
    text: [
      "## Prompt composer sketch",
      "",
      "Compose `PromptInput` with a model picker in `toolbarEnd` and keep the draft controlled:",
      "",
      ...code,
      "",
      "- Enter sends and Shift+Enter adds a new line.",
      '- While generating, pass `state="generating"` and `onStop`.',
    ].join("\n"),
  };
}

function buildMath(locale: Locale): MockReply {
  const text = [
    locale === "zh-CN" ? "高斯积分可以写成闭式解：" : "The Gaussian integral has a closed form:",
    "",
    "$$",
    "\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}",
    "$$",
    "",
    locale === "zh-CN"
      ? "把积分平方后换到极坐标："
      : "Square the integral and switch to polar coordinates:",
    "",
    "$$",
    "\\left(\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx\\right)^2 = \\int_0^{2\\pi}\\int_0^{\\infty} e^{-r^2} r\\,dr\\,d\\theta = \\pi",
    "$$",
    "",
    locale === "zh-CN"
      ? "取正平方根得到 $\\sqrt{\\pi}$。"
      : "Taking the positive square root gives $\\sqrt{\\pi}$.",
  ].join("\n");
  if (locale === "zh-CN") {
    return {
      reasoningSteps: [
        "识别高斯积分，并想到极坐标换元证明。",
        "同时保留结论与换元过程，方便读者跟上。",
      ],
      tools: [
        {
          id: "verify",
          title: "核对积分恒等式",
          detail: "实轴上的 ∫ e^-x² dx = √π。",
        },
      ],
      text,
    };
  }
  return {
    reasoningSteps: [
      "Recognise the Gaussian integral and its polar-coordinate proof.",
      "Keep both the statement and the substitution visible so the result is easy to follow.",
    ],
    tools: [
      {
        id: "verify",
        title: "Checked the integral identity",
        detail: "∫ e^-x² dx = √π over the real line.",
      },
    ],
    text,
  };
}

function buildDiagram(locale: Locale): MockReply {
  if (locale === "zh-CN") {
    return {
      reasoningSteps: ["梳理一条脚本化回答从提示词到渲染结果的路径。"],
      text: [
        "一条脚本化回答会经过四个步骤：",
        "",
        "```mermaid",
        "flowchart LR",
        '  A["提示词"] --> B["选择脚本回答"]',
        '  B --> C["流式渲染 Markdown"]',
        '  C --> D["渲染 KaTeX 与 Mermaid"]',
        "```",
        "",
        "每一步都在浏览器中完成，所以演示可以离线运行。",
      ].join("\n"),
    };
  }
  return {
    reasoningSteps: ["Trace the path of a scripted reply from prompt to rendered answer."],
    text: [
      "A scripted reply moves through four steps:",
      "",
      "```mermaid",
      "flowchart LR",
      '  A["Prompt"] --> B["Pick a scripted reply"]',
      '  B --> C["Stream markdown"]',
      '  C --> D["Render KaTeX & Mermaid"]',
      "```",
      "",
      "Every step runs in the browser, so the demo works offline.",
    ].join("\n"),
  };
}

function buildGreeting(locale: Locale): MockReply {
  return {
    text:
      locale === "zh-CN"
        ? "你好！这是 bdesign 对话组件的脚本化演示。可以让我总结调研、画流程图、讲公式或写一段 React 组件代码，看看不同内容块的渲染效果。"
        : "Hello! I'm a scripted demo of bdesign's chat components. Ask for a research summary, a flowchart, some math, or a React sketch to see the rich content blocks.",
  };
}

export function buildReply(topic: ReplyTopic, locale: Locale): MockReply {
  switch (topic) {
    case "code":
      return buildCode(locale);
    case "math":
      return buildMath(locale);
    case "diagram":
      return buildDiagram(locale);
    case "greeting":
      return buildGreeting(locale);
    default:
      return buildResearch(locale);
  }
}

export function createReply(prompt: string, locale: Locale): MockReply {
  return buildReply(topicForPrompt(prompt), locale);
}

export function replyToMeta(reply: MockReply, locale: Locale): AssistantMeta {
  return {
    reasoningSteps: reply.reasoningSteps,
    tools: reply.tools,
    sources: reply.sources,
    citations: reply.sources ? citationsFor(reply.sources, locale) : undefined,
    durationMs: 3000,
  };
}
