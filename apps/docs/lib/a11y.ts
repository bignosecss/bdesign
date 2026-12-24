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
    keyboard: ["布局容器本身不可聚焦；消息滚动、操作与面板的键盘约定由内部组件负责。"],
    semantics: [
      "渲染为普通 div 列布局，不引入额外的 ARIA 角色。",
      "内部由 ChatMessageList（region）、ChatMessage（group）、ChatStatus（status）等组件提供语义。",
    ],
  },
  ChatMessageList: {
    keyboard: [
      "滚动区域可 Tab 聚焦，获得焦点后可用方向键与 Page Up / Down 滚动。",
      "stickToBottom 时 Jump to latest 按钮在离开底部后进入 Tab 顺序，隐藏时 inert。",
    ],
    semantics: [
      "滚动容器使用 role=region 与必填的 aria-label。",
      "Jump to latest 是原生 button，不依赖 hover。",
    ],
  },
  ChatMessage: {
    keyboard: [
      "消息操作在悬停或键盘聚焦时出现；隐藏时 inert，不进入 Tab 顺序。",
      "Retry 是行内 button，Enter / Space 触发。",
    ],
    semantics: [
      "每条消息是带名称的 group，名称默认为 User / Assistant / System message。",
      "state=streaming 在气泡上标记 aria-busy；错误使用 role=alert 并保留已有文本。",
    ],
  },
  ChatCitation: {
    keyboard: ["Tab 聚焦引用胶囊；悬停或聚焦时来源卡打开。"],
    semantics: [
      "胶囊按钮的无障碍名称由 label 提供。",
      "来源卡是 role=tooltip 的预览层，不是可聚焦的第二个动作。",
    ],
  },
  ChatToolCall: {
    keyboard: ["Enter / Space 展开或收起证据面板；焦点环由 focus-visible 提供。"],
    semantics: [
      "触发器保留 aria-expanded / aria-controls（由 Base UI Collapsible 提供）。",
      "状态名通过 sr-only 附加到标题后，屏幕阅读器能听到 Queued / Running / Done / Error。",
    ],
  },
  ChatToolTimeline: {
    keyboard: ["列表本身不可聚焦；条目标题与状态按文档顺序被朗读。"],
    semantics: [
      "使用有序列表 ol，label 提供无障碍名称。",
      "heading 以 aria-live=polite 播报计数；每条状态通过 sr-only 补全。",
    ],
  },
  ChatApproval: {
    keyboard: ["Allow / Deny 是两个原生 button，Enter / Space 触发。"],
    semantics: [
      "卡片是带 aria-labelledby 的 group，标题使用 h3。",
      "结果出现后以 role=status 播报，并移除两个动作按钮。",
    ],
  },
  ChatStatus: {
    keyboard: ["不可交互；状态词只读。"],
    semantics: [
      "每个变体都使用 role=status，label 必填且始终可见。",
      "循环进行中 aria-live=off，完成或失败后切换为 polite。",
    ],
  },
  ChatStreamingText: {
    keyboard: ["不可聚焦；纯阅读内容。"],
    semantics: [
      "caret 与打字机光标 aria-hidden，不改变文本内容。",
      "typewriter 只影响视觉揭示；完整文本在 reduced motion 下直接显示。",
    ],
  },
  ChatArtifactPanel: {
    keyboard: [
      "requestOpen(next, { focus: true }) 在切换后把焦点送到面板或主列。",
      "面板内控件只在面板打开时可聚焦。",
    ],
    semantics: [
      "面板是带 aria-label 的 region；关闭时同时 inert 与 aria-hidden。",
      "push 模式的主列与面板焦点环都由 focus-visible 提供。",
    ],
  },
  ChatComposer: {
    keyboard: [
      "输入框内 Enter 提交原生 form；生成中按钮切换为停止。",
      "附件移除按钮与发送/停止按钮都单独可聚焦。",
    ],
    semantics: [
      "label 通过 sr-only label 与输入框关联；生成中表单标记 aria-busy。",
      "发送/停止 IconButton 的无障碍名称随状态切换，图标 aria-hidden。",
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
