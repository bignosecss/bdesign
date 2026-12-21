type A11yNote = { keyboard: string[]; semantics: string[] };

export const a11yNotes: Record<string, A11yNote> = {
  Text: {
    keyboard: ["不可聚焦；纯阅读内容。"],
    semantics: ["用 `as` 选择元素，避免为了样式破坏文档结构。"],
  },
  Heading: {
    keyboard: ["不可聚焦。"],
    semantics: ["`level` 决定 h1-h6；每页只应有一个 h1。"],
  },
  Button: {
    keyboard: ["Enter 与 Space 都能触发。", "焦点环由 `:focus-visible` 提供。"],
    semantics: ['默认为 `type="button"`，不会意外提交表单。', "`asChild` 渲染链接时保留链接语义。"],
  },
  IconButton: {
    keyboard: ["Enter 与 Space 都能触发。"],
    semantics: ["`label` 是必需的，会成为 `aria-label`；图标本身 `aria-hidden`。"],
  },
  Field: {
    keyboard: ["控件保留原生键盘行为。"],
    semantics: [
      "label 通过 `htmlFor` 关联控件。",
      "description 与 error 通过 `aria-describedby` 关联。",
      '有 error 时控件标记 `aria-invalid`，错误信息使用 `role="alert"`。',
    ],
  },
  Input: {
    keyboard: ["原生输入行为；Tab 进入、Escape 不改变值。"],
    semantics: ["`aria-invalid` 会改变边框颜色。", "placeholder 不能替代 label。"],
  },
  Textarea: {
    keyboard: ["原生输入行为；可垂直缩放。"],
    semantics: ["使用 Field 提供可见标签。"],
  },
  Card: {
    keyboard: ["容器本身不可聚焦。"],
    semantics: ["标题使用 `CardTitle`（h3），保持大纲层级。"],
  },
  Badge: {
    keyboard: ["不可交互。"],
    semantics: ["纯文本状态；不要用颜色作为唯一信息。"],
  },
  Chip: {
    keyboard: ["Enter 与 Space 切换；移除按钮单独可聚焦。"],
    semantics: ["选中态通过 `aria-pressed` 暴露。", "可移除的 chip 是两个控件，不是一个。"],
  },
  Avatar: {
    keyboard: ["不可交互。"],
    semantics: ['图片使用 `alt`；无图时首字母回退带 `role="img"` 与 `aria-label`。'],
  },
  Dialog: {
    keyboard: ["Escape 关闭。", "Tab / Shift+Tab 在对话框内循环；关闭后焦点回到触发器。"],
    semantics: [
      'role="dialog" 与 aria-modal 由底座提供。',
      "Dialog.Title 必填，成为对话框的无障碍名称。",
      "内容不可见时不会进入 tab 顺序。",
    ],
  },
  Menu: {
    keyboard: [
      "Enter / Space / ArrowDown 打开。",
      "ArrowUp / ArrowDown 移动，Home / End 跳转，输入字符做 typeahead。",
      "Escape 关闭并把焦点还给触发器。",
    ],
    semantics: ["使用 menu / menuitem 角色。", "高亮项通过 data-highlighted 呈现，不依赖 hover。"],
  },
  HoverCard: {
    keyboard: [
      "悬停或聚焦触发器后延迟打开；指针移入卡片或途经触发器与卡片之间时保持打开，移出后经 closeDelay 关闭。",
      "ArrowDown 打开并把焦点移到卡片内第一个可聚焦控件，ArrowUp 聚焦最后一个（没有可聚焦控件时焦点留在触发器）。",
      "Enter / Space 或点击打开；已打开时再次激活不关闭，而是把焦点送入第一个控件。",
      "卡片内沿用原生控件键盘行为；Escape 关闭，焦点在卡片内时回到触发器；Tab / Shift+Tab 离开触发器或卡片时关闭，从卡片内离开时焦点回到触发器。",
    ],
    semantics: [
      "触发器默认是原生 button，暴露 aria-expanded 与打开时的 aria-controls（指向弹层 id）。",
      "弹层是通用容器，不强制 role；交互语义由内容提供，例如原生 radio 或 radiogroup。",
      "悬停或聚焦打开时不抢焦点；弹层 Portal 到 document.body，内容需要自己的可访问名称。",
    ],
  },
  Tabs: {
    keyboard: [
      "Left / Right 在标签之间移动。",
      "Home / End 跳到首尾。",
      "Tab 从当前标签进入对应的面板。",
    ],
    semantics: [
      "tablist / tab / tabpanel 角色与 aria-controls 由底座提供。",
      "只有当前标签在 tab 顺序里（roving tabindex）。",
    ],
  },
  Select: {
    keyboard: [
      "Enter / Space / ArrowDown 打开。",
      "方向键移动，输入字符做 typeahead。",
      "Escape 关闭；选择后焦点回到触发器。",
    ],
    semantics: [
      "触发器是 combobox，列表是 listbox，选项是 option。",
      "必须提供 aria-label 或由 Field 提供可见标签。",
    ],
  },
  Toast: {
    keyboard: ["焦点不需要移动到通知上。", "关闭按钮可聚焦，Escape 不会误关其他浮层。"],
    semantics: ["使用 live region；低优先级礼貌播报。", "Toast.Provider 要放在应用根部一次。"],
  },
  Dot: {
    keyboard: ["不可聚焦。"],
    semantics: ["默认 `aria-hidden`；颜色有含义时必须提供 `label`。"],
  },
  Chat: {
    keyboard: [
      "`ChatMessageList` 是 `role=region` 的可聚焦滚动区域，Tab 进入后可用方向键与 Page Up/Down 滚动。",
      "消息操作在悬停或键盘聚焦时出现；隐藏时 `inert`，不进入 tab 顺序。",
      "工具卡触发器使用 Enter / Space 展开；引用胶囊悬停或聚焦时打开来源卡。",
      "`ChatArtifactPanel` 在用户触发开关后把焦点送到面板或主列。",
    ],
    semantics: [
      "`ChatMessage.from` 决定发送者语义；`state=streaming` 在气泡上标记 `aria-busy`。",
      "`ChatStatus` 把循环和状态词绑定；`ChatApproval` 的结果使用 `role=status`。",
      "错误消息保留已生成文本，Retry 是行内按钮而不是 toast。",
      "产物面板关闭时同时 `inert` 与 `aria-hidden`。",
    ],
  },
  AskUserQuestion: {
    keyboard: [
      "原生 radio / checkbox 语义：Space 切换，单选组内用方向键移动选项。",
      "数字键 1–9 选择对应选项；焦点在自由输入框内时不拦截按键。",
      "单选在非最后一题选择后 200ms 自动进入下一题，并把焦点送到新题标题；最后一题始终显式提交。",
      "收起按钮带 aria-expanded / aria-controls；收起后题体使用 hidden 离开 Tab 顺序。",
    ],
    semantics: [
      "整个卡片是带 label 的 form；每题用 fieldset + legend，选项是原生 input + label。",
      "选项名称由可见 label 提供，描述通过 aria-describedby 关联；Recommended 徽标进入可访问名称。",
      "onSubmit 返回每题一条答案：selected、trimmed custom 与 skipped。",
      "未回答就按 Next / Submit 时在 role=status 提示，并把焦点移到第一个控件。",
    ],
  },
  ChatMessageRail: {
    keyboard: [
      "Tab 聚焦整条 rail；焦点环始终可见。",
      "ArrowUp / ArrowDown 移动一个刻度，Home / End 跳到首尾。",
      "Enter / Space 跳到当前预览的消息；Escape 清除预览。",
    ],
    semantics: [
      "rail 是一个原生 button，名称随预览消息变化：`Jump to message: {userText}`。",
      "刻度是 `aria-hidden`；预览卡也不进入 tab 顺序、不抢焦点。",
      "`pointer: coarse` 下隐藏 rail；逻辑属性让 RTL 从起始侧布局。",
    ],
  },
  Skeleton: {
    keyboard: ["不可聚焦。"],
    semantics: [
      "始终 `aria-hidden`；加载状态必须由文字或 live region 说明。",
      "`variant` 只表达形状角色，宽度由布局类提供。",
    ],
  },
  Progress: {
    keyboard: ["不可聚焦。"],
    semantics: [
      "使用原生 `role=progressbar`，并暴露 `aria-valuenow` / `aria-valuemax`。",
      "`label` 是必需的，通过 `aria-labelledby` 关联。",
      "只支持确定进度；不确定工作用 `ChatStatus`。",
    ],
  },
};
