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
};
