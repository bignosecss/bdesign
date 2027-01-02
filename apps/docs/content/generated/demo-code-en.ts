// GENERATED FILE - run `pnpm --filter bdesign-docs registry` after adding an English demo.
// English demo source when <Name>.demo.en.tsx exists; zh demo source fallback until then.
export type DemoCodeBlock = { name: string; code: string };

export const demoCodeEn: Record<string, DemoCodeBlock[]> = {
  "Heading": [
    {
      "name": "Levels",
      "code": "export const Levels = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={1} size=\"lg\">\n      Page title\n    </Heading>\n    <Heading level={2}>Section title</Heading>\n    <Heading level={3} size=\"sm\">\n      Subsection title\n    </Heading>\n  </div>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Heading level={2} size=\"display\">\n      64/68\n    </Heading>\n    <Heading level={2} size=\"xl\">\n      32/40\n    </Heading>\n    <Heading level={2} size=\"lg\">\n      24/32\n    </Heading>\n    <Heading level={2} size=\"md\">\n      18/28\n    </Heading>\n    <Heading level={2} size=\"sm\">\n      16/24\n    </Heading>\n  </div>\n);"
    }
  ],
  "Text": [
    {
      "name": "Tones",
      "code": "export const Tones = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Text>Primary body copy that carries actionable information.</Text>\n    <Text tone=\"secondary\">Secondary supporting copy that explains the body above.</Text>\n    <Text tone=\"tertiary\">Skippable metadata, such as a timestamp.</Text>\n  </div>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex flex-col gap-2\">\n    <Text size=\"body-lg\">body-lg 16/24</Text>\n    <Text size=\"body-md\">body-md 14/20</Text>\n    <Text size=\"body-sm\">body-sm 12/16</Text>\n  </div>\n);"
    },
    {
      "name": "Paragraph",
      "code": "export const Paragraph = () => (\n  <Text as=\"p\" tone=\"secondary\">\n    Text chooses its element with <code>as</code> and expresses hierarchy with <code>tone</code>; it\n    accepts no font-size or colour props.\n  </Text>\n);"
    }
  ],
  "Button": [
    {
      "name": "Filled",
      "code": "export const Filled = () => <Button variant=\"filled\">Save</Button>;"
    },
    {
      "name": "Variants",
      "code": "export const Variants = () => (\n  <div className=\"flex flex-wrap items-center gap-3\">\n    <Button variant=\"filled\">Save</Button>\n    <Button variant=\"tonal\">Preview</Button>\n    <Button variant=\"text\">Cancel</Button>\n    <Button variant=\"outlined\">Export</Button>\n    <Button variant=\"ghost\">More</Button>\n  </div>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex flex-wrap items-center gap-3\">\n    <Button size=\"xs\">Inline</Button>\n    <Button size=\"sm\">Small</Button>\n    <Button size=\"md\">Default</Button>\n    <Button size=\"lg\">Large</Button>\n  </div>\n);"
    },
    {
      "name": "AsLink",
      "code": "export const AsLink = () => (\n  <Button render={<a href=\"/settings\" />} variant=\"text\">\n    Open settings\n  </Button>\n);"
    },
    {
      "name": "Disabled",
      "code": "export const Disabled = () => <Button disabled>Disabled</Button>;"
    }
  ],
  "IconButton": [
    {
      "name": "Ghost",
      "code": "export const Ghost = () => (\n  <IconButton label=\"Close\">\n    <CloseIcon />\n  </IconButton>\n);"
    },
    {
      "name": "Variants",
      "code": "export const Variants = () => (\n  <div className=\"flex items-center gap-3\">\n    <IconButton label=\"New\" variant=\"filled\">\n      <PlusIcon />\n    </IconButton>\n    <IconButton label=\"New\" variant=\"tonal\">\n      <PlusIcon />\n    </IconButton>\n    <IconButton label=\"Close\" variant=\"outlined\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"Close\" variant=\"text\">\n      <CloseIcon />\n    </IconButton>\n  </div>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex items-center gap-3\">\n    <IconButton label=\"Close\" size=\"sm\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"Close\" size=\"md\">\n      <CloseIcon />\n    </IconButton>\n    <IconButton label=\"Close\" size=\"lg\">\n      <CloseIcon />\n    </IconButton>\n  </div>\n);"
    }
  ],
  "Field": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <Field\n    className=\"w-full max-w-sm\"\n    label=\"Project name\"\n    description={\"Shown on the board, 24\\u00a0characters max.\"}\n  >\n    <Input placeholder=\"e.g. Mobile redesign\" />\n  </Field>\n);"
    },
    {
      "name": "Required",
      "code": "export const Required = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Owner\" required>\n    <Input placeholder=\"Enter a name\" />\n  </Field>\n);"
    },
    {
      "name": "Invalid",
      "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Email\" error=\"Enter a valid email address\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
    }
  ],
  "Input": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Project name\">\n    <Input placeholder=\"e.g. Mobile redesign\" />\n  </Field>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex w-full max-w-sm flex-col gap-3\">\n    <Input size=\"sm\" aria-label=\"Small\" placeholder=\"Small\" />\n    <Input size=\"md\" aria-label=\"Default\" placeholder=\"Default\" />\n  </div>\n);"
    },
    {
      "name": "Invalid",
      "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Email\" error=\"Enter a valid email address\">\n    <Input type=\"email\" defaultValue=\"not-an-email\" />\n  </Field>\n);"
    },
    {
      "name": "Disabled",
      "code": "export const Disabled = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Read-only field\">\n    <Input disabled defaultValue=\"Not editable\" />\n  </Field>\n);"
    }
  ],
  "SegmentedControl": [
    {
      "name": "Appearance",
      "code": "export const Appearance = () => {\n  const [theme, setTheme] = useState(\"system\");\n  const current = OPTIONS.find((option) => option.value === theme)?.label ?? theme;\n\n  return (\n    <div className=\"flex flex-col items-start gap-3\">\n      <SegmentedControl\n        label=\"Appearance\"\n        options={OPTIONS}\n        value={theme}\n        onValueChange={setTheme}\n      />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        Current: {current}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Select": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <div className=\"w-64\">\n    <Select defaultValue=\"todo\">\n      <SelectTrigger aria-label=\"Status\" />\n      <SelectContent>\n        <SelectItem value=\"todo\">\n          <SelectItemText>To do</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n        <SelectItem value=\"doing\">\n          <SelectItemText>In progress</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n        <SelectItem value=\"done\">\n          <SelectItemText>Done</SelectItemText>\n          <SelectItemIndicator />\n        </SelectItem>\n      </SelectContent>\n    </Select>\n  </div>\n);"
    },
    {
      "name": "InField",
      "code": "export const InField = () => {\n  const [value, setValue] = useState<string | null>(null);\n  return (\n    <div className=\"w-64\">\n      <Field label=\"Priority\" description=\"Controls the order of tasks in the list.\">\n        <Select value={value} onValueChange={(next) => setValue(next as string | null)}>\n          <SelectTrigger placeholder=\"Select priority\" />\n          <SelectContent>\n            <SelectItem value=\"high\">\n              <SelectItemText>High</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n            <SelectItem value=\"medium\">\n              <SelectItemText>Medium</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n            <SelectItem value=\"low\">\n              <SelectItemText>Low</SelectItemText>\n              <SelectItemIndicator />\n            </SelectItem>\n          </SelectContent>\n        </Select>\n      </Field>\n      <p className=\"mt-2 text-body-sm text-content-secondary\">\n        Current value: {value ?? \"Not selected\"}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Textarea": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Notes\" description={\"500\\u00a0characters max.\"}>\n    <Textarea rows={4} placeholder=\"Add more detail…\" />\n  </Field>\n);"
    },
    {
      "name": "Invalid",
      "code": "export const Invalid = () => (\n  <Field className=\"w-full max-w-sm\" label=\"Notes\" error=\"Content exceeds the length limit\">\n    <Textarea rows={3} defaultValue=\"This note is over the limit.\" />\n  </Field>\n);"
    }
  ],
  "Avatar": [
    {
      "name": "Fallback",
      "code": "export const Fallback = () => <Avatar alt=\"Avery\" fallback=\"A\" />;"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex items-end gap-3\">\n    <Avatar alt=\"Avery\" fallback=\"A\" size=\"sm\" />\n    <Avatar alt=\"Avery\" fallback=\"A\" size=\"md\" />\n    <Avatar alt=\"Avery\" fallback=\"A\" size=\"lg\" />\n  </div>\n);"
    },
    {
      "name": "WithImage",
      "code": "export const WithImage = () => (\n  <Avatar\n    alt=\"Avery\"\n    fallback=\"A\"\n    src=\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23ffcbf1'/%3E%3Ccircle cx='24' cy='18' r='8' fill='%238c4382'/%3E%3Cpath d='M8 46c2-10 8-14 16-14s14 4 16 14z' fill='%238c4382'/%3E%3C/svg%3E\"\n  />\n);"
    }
  ],
  "Badge": [
    {
      "name": "Tones",
      "code": "export const Tones = () => (\n  <div className=\"flex flex-wrap items-center gap-2\">\n    <Badge>Default</Badge>\n    <Badge tone=\"accent\">Brand</Badge>\n    <Badge tone=\"success\">Done</Badge>\n    <Badge tone=\"warning\">Needs review</Badge>\n    <Badge tone=\"info\">Info</Badge>\n    <Badge tone=\"error\">Blocked</Badge>\n  </div>\n);"
    },
    {
      "name": "Sizes",
      "code": "export const Sizes = () => (\n  <div className=\"flex items-center gap-2\">\n    <Badge size=\"sm\">Small</Badge>\n    <Badge size=\"md\">Default</Badge>\n  </div>\n);"
    }
  ],
  "Card": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <Card className=\"w-full max-w-sm\">\n    <CardHeader>\n      <CardTitle>Mobile redesign</CardTitle>\n      <CardDescription>Updated 3&nbsp;minutes ago</CardDescription>\n    </CardHeader>\n    <CardContent>Three tasks in progress, due this Friday.</CardContent>\n  </Card>\n);"
    },
    {
      "name": "WithFooter",
      "code": "export const WithFooter = () => (\n  <Card className=\"w-full max-w-sm\">\n    <CardHeader>\n      <CardTitle>Project settings</CardTitle>\n      <CardDescription>Changes apply immediately.</CardDescription>\n    </CardHeader>\n    <CardContent>Members, notifications, and permissions.</CardContent>\n    <CardFooter>\n      <Button variant=\"tonal\" size=\"sm\">\n        View\n      </Button>\n      <Button variant=\"text\" size=\"sm\">\n        Cancel\n      </Button>\n    </CardFooter>\n  </Card>\n);"
    }
  ],
  "Chip": [
    {
      "name": "Selectable",
      "code": "export const Selectable = () => {\n  const [selected, setSelected] = useState(true);\n  return (\n    <Chip selected={selected} onClick={() => setSelected((value) => !value)}>\n      Done\n    </Chip>\n  );\n};"
    },
    {
      "name": "FilterRow",
      "code": "export const FilterRow = () => {\n  const [active, setActive] = useState<string[]>([\"In progress\"]);\n  const options = [\"All\", \"In progress\", \"Archived\"];\n  return (\n    <div className=\"flex flex-wrap gap-2\">\n      {options.map((option) => (\n        <Chip\n          key={option}\n          selected={active.includes(option)}\n          onClick={() =>\n            setActive((current) =>\n              current.includes(option)\n                ? current.filter((value) => value !== option)\n                : [...current, option],\n            )\n          }\n        >\n          {option}\n        </Chip>\n      ))}\n    </div>\n  );\n};"
    },
    {
      "name": "Removable",
      "code": "export const Removable = () => {\n  const [visible, setVisible] = useState(true);\n  if (!visible) return null;\n  return (\n    <Chip selected onRemove={() => setVisible(false)} removeLabel=\"Remove Design review\">\n      Design review\n    </Chip>\n  );\n};"
    }
  ],
  "Dot": [
    {
      "name": "Tones",
      "code": "export const Tones = () => (\n  <div className=\"flex items-center gap-3\">\n    <Dot />\n    <Dot tone=\"accent\" />\n    <Dot tone=\"success\" />\n    <Dot tone=\"warning\" />\n    <Dot tone=\"info\" />\n    <Dot tone=\"error\" />\n  </div>\n);"
    },
    {
      "name": "WithLabel",
      "code": "export const WithLabel = () => <Dot tone=\"success\" label=\"Online\" />;"
    },
    {
      "name": "Inline",
      "code": "export const Inline = () => (\n  <span className=\"inline-flex items-center gap-2 text-body-sm text-content-secondary\">\n    <Dot tone=\"warning\" />\n    Waiting for review\n  </span>\n);"
    }
  ],
  "ArtifactPanel": [
    {
      "name": "ArtifactPanel",
      "code": "export const ArtifactPanel = () => {\n  const [open, setOpen] = useState(true);\n  const panelRef = useRef<ArtifactPanelHandle>(null);\n\n  return (\n    <div className=\"flex w-full max-w-xl flex-col gap-2\">\n      <ArtifactPanelRoot\n        ref={panelRef}\n        open={open}\n        onOpenChange={setOpen}\n        label=\"Artifact\"\n        className=\"h-48\"\n        panel={\n          <div className=\"flex flex-col gap-2\">\n            <Text size=\"label-sm\">25 New Blogs</Text>\n            <Text size=\"caption\" tone=\"secondary\">\n              Drafts grouped by search intent.\n            </Text>\n            <div className=\"flex flex-col gap-2\">\n              <span className=\"h-2 w-11/12 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-3/4 rounded-full bg-border-default\" />\n              <span className=\"h-2 w-4/5 rounded-full bg-border-default\" />\n            </div>\n          </div>\n        }\n      >\n        <div className=\"flex flex-col gap-2 p-3\">\n          <Text size=\"label-sm\">Battery life and health</Text>\n          <Text size=\"body-sm\" tone=\"secondary\">\n            Battery life is now the strongest angle for Wrenfield. I drafted 25 blog topics from the\n            top cited videos.\n          </Text>\n        </div>\n      </ArtifactPanelRoot>\n      <Button\n        variant=\"outlined\"\n        size=\"sm\"\n        className=\"self-start\"\n        onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}\n      >\n        {open ? \"Close panel\" : \"Open artifact\"}\n      </Button>\n    </div>\n  );\n};"
    }
  ],
  "Bubble": [
    {
      "name": "Surfaces",
      "code": "export const Surfaces = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\">\n      <Bubble>Why is the checkout deploy so slow?</Bubble>\n    </Message>\n    <Message from=\"assistant\">\n      <p className=\"text-body-md text-content-primary\">\n        The slowdown started with the 14:05 deploy, which rebuilt the checkout cache.\n      </p>\n    </Message>\n    <Message from=\"system\">Conversation started · 10:42</Message>\n  </div>\n);"
    },
    {
      "name": "Variants",
      "code": "export const Variants = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\" label=\"User message\">\n      <Bubble>Publish the three drafts we approved yesterday.</Bubble>\n    </Message>\n    <Message from=\"user\" label=\"User message with outlined surface\">\n      <Bubble variant=\"outlined\">Keep this draft private for now.</Bubble>\n    </Message>\n  </div>\n);"
    }
  ],
  "Chat": [
    {
      "name": "Conversation",
      "code": "export const Conversation = () => {\n  const [value, setValue] = useState(\"Summarize the battery research\");\n\n  return (\n    <Chat className=\"w-full max-w-md\">\n      <MessageScroller label=\"Conversation\" className=\"h-64\">\n        <Message from=\"user\">\n          <Bubble>What is the strongest angle for Wrenfield?</Bubble>\n        </Message>\n        <Message\n          from=\"assistant\"\n          actions={\n            <TooltipProvider>\n              <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Copy\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <CopyIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Copy</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Retry\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <RetryIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Retry</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Good\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <GoodIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Good</TooltipContent>\n                </Tooltip>\n              </div>\n            </TooltipProvider>\n          }\n        >\n          Battery life is the strongest angle. I drafted three ads around it.\n        </Message>\n        <Message from=\"assistant\" state=\"streaming\">\n          Prompt volumes exceed 5,000 a week\n        </Message>\n      </MessageScroller>\n      <PromptInput\n        label=\"Message\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => setValue(\"\")}\n      />\n    </Chat>\n  );\n};"
    },
    {
      "name": "ConversationOverlay",
      "code": "export const ConversationOverlay = () => {\n  const [value, setValue] = useState(\"\");\n\n  return (\n    <Chat\n      className=\"h-72 w-full max-w-md\"\n      composerPlacement=\"overlay\"\n      composer={\n        <ComposerLane>\n          <PromptInput\n            label=\"Message\"\n            value={value}\n            onValueChange={setValue}\n            onSubmit={() => setValue(\"\")}\n          />\n        </ComposerLane>\n      }\n    >\n      <MessageScroller label=\"Conversation\" stickToBottom className=\"min-h-0 flex-1\">\n        <Message from=\"user\">\n          <Bubble>What is the strongest angle for Wrenfield?</Bubble>\n        </Message>\n        <Message\n          from=\"assistant\"\n          actions={\n            <TooltipProvider>\n              <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Copy\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <CopyIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Copy</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Retry\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <RetryIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Retry</TooltipContent>\n                </Tooltip>\n                <Tooltip>\n                  <TooltipTrigger\n                    render={\n                      <IconButton\n                        label=\"Good\"\n                        variant=\"ghost\"\n                        size=\"sm\"\n                        className=\"size-7 pointer-coarse:size-11\"\n                      />\n                    }\n                  >\n                    <GoodIcon />\n                  </TooltipTrigger>\n                  <TooltipContent>Good</TooltipContent>\n                </Tooltip>\n              </div>\n            </TooltipProvider>\n          }\n        >\n          Battery life is the strongest angle. I drafted three ads around it.\n        </Message>\n        <Message from=\"assistant\" state=\"streaming\">\n          Prompt volumes exceed 5,000 a week\n        </Message>\n      </MessageScroller>\n    </Chat>\n  );\n};"
    }
  ],
  "Checkpoint": [
    {
      "name": "RestorableCheckpoint",
      "code": "export const RestorableCheckpoint = () => {\n  const [restored, setRestored] = useState(false);\n  return (\n    <div className=\"w-full max-w-lg\">\n      <Checkpoint\n        title=\"Checkpoint before editing files\"\n        meta=\"3 files\"\n        state={restored ? \"restored\" : \"saved\"}\n        onRestore={() => setRestored(true)}\n      />\n    </div>\n  );\n};"
    }
  ],
  "CodeBlock": [
    {
      "name": "LanguageAndCopy",
      "code": "export const LanguageAndCopy = () => (\n  <div className=\"w-full max-w-md\">\n    <CodeBlock language=\"ts\" code={SAMPLE} />\n  </div>\n);"
    },
    {
      "name": "NumberedLines",
      "code": "export const NumberedLines = () => (\n  <div className=\"w-full max-w-md\">\n    <CodeBlock language=\"ts\" code={SAMPLE} lineNumbers />\n  </div>\n);"
    }
  ],
  "ComposerLane": [
    {
      "name": "OverlayComposer",
      "code": "export const OverlayComposer = () => {\n  const [value, setValue] = useState(\"\");\n  const [sent, setSent] = useState<string | null>(null);\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <Chat\n        className=\"h-72 w-full overflow-hidden rounded-lg border border-border-default bg-surface-page\"\n        composerPlacement=\"overlay\"\n        composer={\n          <ComposerLane className=\"mx-auto w-full max-w-sm\">\n            <PromptInput\n              label=\"Message\"\n              placeholder=\"Keep typing…\"\n              value={value}\n              onValueChange={setValue}\n              onSubmit={() => {\n                setSent(value.trim() || \"empty message\");\n                setValue(\"\");\n              }}\n            />\n          </ComposerLane>\n        }\n      >\n        <MessageScroller label=\"Conversation\" stickToBottom className=\"min-h-0 flex-1\">\n          {LINES.map((line, index) => (\n            <Message key={line} from={index % 2 === 0 ? \"user\" : \"assistant\"}>\n              {index % 2 === 0 ? <Bubble>{line}</Bubble> : line}\n            </Message>\n          ))}\n        </MessageScroller>\n      </Chat>\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        {sent\n          ? `Sent: ${sent}`\n          : \"The lane is transparent above the shell; only the shell and bottom strip cover content.\"}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Confirmation": [
    {
      "name": "Approval",
      "code": "export const Approval = () => {\n  const [result, setResult] = useState<\"idle\" | \"approved\" | \"denied\">(\"idle\");\n\n  return (\n    <Confirmation\n      title=\"Publish 3 drafts to Wrenfield?\"\n      description=\"This makes them public on your blog and newsletter.\"\n      result={result}\n      onAllow={() => setResult(\"approved\")}\n      onDeny={() => setResult(\"denied\")}\n    />\n  );\n};"
    }
  ],
  "Context": [
    {
      "name": "ContextUsage",
      "code": "export const ContextUsage = () => (\n  <div className=\"flex w-full max-w-lg items-center justify-between gap-3\">\n    <p className=\"min-w-0 text-body-sm text-content-secondary\">\n      Context usage sits at the end of the composer toolbar.\n    </p>\n    <Context\n      label=\"Context usage\"\n      used={42000}\n      limit={128000}\n      items={[\n        { id: \"system\", label: \"System prompt\", tokens: 4200 },\n        { id: \"tools\", label: \"Tools\", tokens: 6800 },\n        { id: \"messages\", label: \"Messages\", tokens: 25100 },\n        { id: \"attachments\", label: \"Attachments\", tokens: 5900 },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "Diff": [
    {
      "name": "UnifiedDiff",
      "code": "export const UnifiedDiff = () => (\n  <div className=\"w-full max-w-lg\">\n    <Diff label=\"Change in src/sync.ts\" path=\"src/sync.ts\" meta=\"+1 −1\" lines={LINES} />\n  </div>\n);"
    }
  ],
  "FileTree": [
    {
      "name": "ChangedFiles",
      "code": "export const ChangedFiles = () => {\n  const [selected, setSelected] = useState(\"chat\");\n  return (\n    <div className=\"w-full max-w-md\">\n      <FileTree label=\"Changed files\" items={FILES} selectedId={selected} onSelect={setSelected} />\n    </div>\n  );\n};"
    }
  ],
  "InlineCitation": [
    {
      "name": "Citations",
      "code": "export const Citations = () => (\n  <p className=\"w-full max-w-md text-body-md text-content-primary\">\n    Battery life{\" \"}\n    <InlineCitation\n      label=\"Source 1: wrenfield.com\"\n      domain=\"wrenfield.com\"\n      title=\"E-bike battery life and health: the 2026 buyer guide\"\n    >\n      1\n    </InlineCitation>{\" \"}\n    is the strongest angle for Wrenfield.\n  </p>\n);"
    }
  ],
  "Markdown": [
    {
      "name": "Answer",
      "code": "export const Answer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown citations={CITATIONS}>{ANSWER}</Markdown>\n  </div>\n);"
    },
    {
      "name": "StreamingAnswer",
      "code": "export const StreamingAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown citations={CITATIONS} streaming flash>\n      {\"Battery life[1](citation:battery) is the **strongest angle**.\"}\n    </Markdown>\n  </div>\n);\n\nconst MATH_ANSWER = [\n  \"Energy conservation reads $E = mc^2$, and the Gaussian integral gives:\",\n  \"\",\n  \"$$\",\n  \"\\\\int_0^\\\\infty e^{-x^2}\\\\,dx = \\\\frac{\\\\sqrt{\\\\pi}}{2}\",\n  \"$$\",\n].join(\"\\n\");\n\nconst DIAGRAM_ANSWER = [\n  \"How an answer is produced:\",\n  \"\",\n  \"```mermaid\",\n  \"flowchart LR\",\n  '  P[\"Prompt\"] --> M[\"Model\"]',\n  '  M --> A[\"Answer\"]',\n  \"```\",\n].join(\"\\n\");"
    },
    {
      "name": "MathAnswer",
      "code": "export const MathAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown>{MATH_ANSWER}</Markdown>\n  </div>\n);"
    },
    {
      "name": "DiagramAnswer",
      "code": "export const DiagramAnswer = () => (\n  <div className=\"w-full max-w-lg\">\n    <Markdown diagramLabel=\"Flow diagram\" diagramErrorLabel=\"Could not render diagram.\">\n      {DIAGRAM_ANSWER}\n    </Markdown>\n  </div>\n);"
    }
  ],
  "Message": [
    {
      "name": "Senders",
      "code": "export const Senders = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"user\">\n      <Bubble>What is the strongest angle for Wrenfield?</Bubble>\n    </Message>\n    <Message from=\"assistant\">Battery life is the strongest angle.</Message>\n    <Message from=\"system\">Conversation started · 10:42</Message>\n  </div>\n);\n\nconst CopyIcon = () => (\n  <svg aria-hidden=\"true\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" className=\"size-4\">\n    <rect x=\"5.5\" y=\"5.5\" width=\"7\" height=\"8\" rx=\"1.5\" strokeWidth=\"1.25\" />\n    <path\n      d=\"M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5\"\n      strokeWidth=\"1.25\"\n      strokeLinecap=\"round\"\n    />\n  </svg>\n);\n\nconst RetryIcon = () => (\n  <svg\n    aria-hidden=\"true\"\n    viewBox=\"0 0 16 16\"\n    fill=\"none\"\n    stroke=\"currentColor\"\n    strokeWidth=\"1.5\"\n    strokeLinecap=\"round\"\n    strokeLinejoin=\"round\"\n    className=\"size-4\"\n  >\n    <path d=\"M13 8a5 5 0 1 1-1.5-3.5\" />\n    <path d=\"M13 2.5V5h-2.5\" />\n  </svg>\n);\n\nconst GoodIcon = () => (\n  <svg\n    aria-hidden=\"true\"\n    viewBox=\"0 0 16 16\"\n    fill=\"none\"\n    stroke=\"currentColor\"\n    strokeWidth=\"1.4\"\n    strokeLinecap=\"round\"\n    strokeLinejoin=\"round\"\n    className=\"size-4\"\n  >\n    <path d=\"M5.5 7v6H3V7h2.5ZM5.5 7l2.4-4.4a1.2 1.2 0 0 1 2.2.9L9.6 6h3a1.2 1.2 0 0 1 1.17 1.5l-.9 4A1.2 1.2 0 0 1 11.7 13H5.5\" />\n  </svg>\n);"
    },
    {
      "name": "Actions",
      "code": "export const Actions = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message\n      from=\"assistant\"\n      label=\"Assistant answer\"\n      actions={\n        <TooltipProvider>\n          <div className=\"-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0\">\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"Copy\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <CopyIcon />\n              </TooltipTrigger>\n              <TooltipContent>Copy</TooltipContent>\n            </Tooltip>\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"Retry\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <RetryIcon />\n              </TooltipTrigger>\n              <TooltipContent>Retry</TooltipContent>\n            </Tooltip>\n            <Tooltip>\n              <TooltipTrigger\n                render={\n                  <IconButton\n                    label=\"Good\"\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"size-7 pointer-coarse:size-11\"\n                  />\n                }\n              >\n                <GoodIcon />\n              </TooltipTrigger>\n              <TooltipContent>Good</TooltipContent>\n            </Tooltip>\n          </div>\n        </TooltipProvider>\n      }\n    >\n      Battery life is the strongest angle. I drafted three ads around it.\n    </Message>\n  </div>\n);"
    },
    {
      "name": "ErrorRetry",
      "code": "export const ErrorRetry = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Message from=\"assistant\" state=\"error\" onRetry={() => {}}>\n      Battery life is the strongest angle.\n    </Message>\n  </div>\n);"
    }
  ],
  "MessageRail": [
    {
      "name": "ConversationRail",
      "code": "export const ConversationRail = () => {\n  const [activeIndex, setActiveIndex] = useState(0);\n  const [previewIndex, setPreviewIndex] = useState<number | null>(null);\n  const listRef = useRef<HTMLDivElement>(null);\n\n  const jumpToMessage = (index: number) => {\n    const root = listRef.current;\n    const region = root?.querySelector<HTMLElement>('[role=\"region\"]');\n    const column = root?.querySelector<HTMLElement>(\"[data-rail-column]\");\n    const target = root?.querySelector<HTMLElement>(`[data-rail-message=\"${index}\"]`);\n    if (!root || !region || !column || !target) return;\n\n    const top =\n      target.getBoundingClientRect().top -\n      region.getBoundingClientRect().top +\n      region.scrollTop -\n      topInsetFor(region, column);\n    const reduced = window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches;\n    region.scrollTo({ top, behavior: reduced ? \"auto\" : \"smooth\" });\n  };\n\n  useEffect(() => {\n    const root = listRef.current;\n    const region = root?.querySelector<HTMLElement>('[role=\"region\"]');\n    const column = root?.querySelector<HTMLElement>(\"[data-rail-column]\");\n    if (!root || !region || !column) return;\n    const anchors = Array.from(root.querySelectorAll<HTMLElement>(\"[data-rail-message]\"));\n    if (anchors.length === 0) return;\n    const update = () => {\n      const inset = topInsetFor(region, column);\n      const regionTop = region.getBoundingClientRect().top;\n      const remaining = region.scrollHeight - region.scrollTop - region.clientHeight;\n      if (remaining <= 40) {\n        setActiveIndex(anchors.length - 1);\n        return;\n      }\n      let next = 0;\n      anchors.forEach((anchor, anchorIndex) => {\n        if (anchor.getBoundingClientRect().top <= regionTop + inset) next = anchorIndex;\n      });\n      setActiveIndex(next);\n    };\n    region.addEventListener(\"scroll\", update, { passive: true });\n    const observer = typeof ResizeObserver !== \"undefined\" ? new ResizeObserver(update) : null;\n    observer?.observe(region);\n    update();\n    return () => {\n      region.removeEventListener(\"scroll\", update);\n      observer?.disconnect();\n    };\n  }, []);\n\n  return (\n    <div className=\"relative h-72 w-full max-w-md\">\n      <MessageScroller ref={listRef} label=\"Demo conversation\" className=\"h-full rounded-lg\">\n        <div\n          data-rail-column=\"\"\n          className=\"flex flex-col gap-3 ps-2 pe-2 pointer-fine:ps-12 pointer-fine:sm:pe-12\"\n        >\n          {RAIL_ITEMS.map((item, index) => (\n            <div key={item.id} className=\"flex flex-col gap-3\">\n              <Message from=\"user\" data-rail-message={index}>\n                <Bubble>{item.user}</Bubble>\n              </Message>\n              {item.assistant ? <Message from=\"assistant\">{item.assistant}</Message> : null}\n            </div>\n          ))}\n        </div>\n      </MessageScroller>\n      <MessageRail\n        label=\"Conversation message minimap\"\n        items={RAIL_ITEMS}\n        activeIndex={activeIndex}\n        previewIndex={previewIndex}\n        onPreviewIndexChange={setPreviewIndex}\n        onJump={(item, index) => {\n          setActiveIndex(RAIL_ITEMS.indexOf(item));\n          jumpToMessage(index);\n        }}\n      />\n    </div>\n  );\n};"
    }
  ],
  "MessageScroller": [
    {
      "name": "StickToBottom",
      "code": "export const StickToBottom = () => (\n  <MessageScroller label=\"Conversation messages\" stickToBottom className=\"h-56 w-full max-w-md\">\n    {[\n      \"I pulled the top 25 videos cited for this topic.\",\n      \"Three of them are from the same channel.\",\n      \"Draft 1: Do e-bike batteries lose range in cold weather?\",\n      \"Draft 2: How long should a charge really last?\",\n      \"Draft 3: Five habits that quietly drain your battery.\",\n      \"I grouped them by search intent.\",\n      \"Informational queries dominate the set.\",\n      \"Commercial queries are a smaller but warmer segment.\",\n    ].map((line, index) => (\n      <Message key={line} from={index % 3 === 0 ? \"user\" : \"assistant\"}>\n        {index % 3 === 0 ? <Bubble>{line}</Bubble> : line}\n      </Message>\n    ))}\n  </MessageScroller>\n);"
    }
  ],
  "ModelSelector": [
    {
      "name": "ModelAndEffort",
      "code": "export const ModelAndEffort = () => {\n  const [model, setModel] = useState(\"wrenfield-2\");\n  const [effort, setEffort] = useState(\"medium\");\n  const modelName = MODELS.find((option) => option.id === model)?.label ?? model;\n  const effortName = EFFORTS.find((option) => option.id === effort)?.label ?? effort;\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col items-start gap-2\">\n      <ModelSelector\n        label=\"Model and effort\"\n        models={MODELS}\n        model={model}\n        onModelChange={setModel}\n        efforts={EFFORTS}\n        effort={effort}\n        onEffortChange={setEffort}\n      />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        Selected: {modelName} · {effortName}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "PermissionMode": [
    {
      "name": "ModeSelector",
      "code": "export const ModeSelector = () => {\n  const [mode, setMode] = useState<PermissionModeId>(\"approval-required\");\n  const current = MODES.find((option) => option.id === mode) ?? MODES[0];\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col items-start gap-2\">\n      <PermissionMode label=\"Permission mode\" modes={MODES} mode={mode} onModeChange={setMode} />\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        Current mode: {current?.label}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Plan": [
    {
      "name": "PlanSteps",
      "code": "export const PlanSteps = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-1\">\n    <Plan\n      label=\"Refactor steps\"\n      heading=\"Plan\"\n      summary=\"1 of 3 steps done\"\n      items={[\n        { id: \"read\", title: \"Read the sync hook\", status: \"done\" },\n        {\n          id: \"edit\",\n          title: \"Add a retry button to the failure banner\",\n          description: \"Reuse the existing retry callback.\",\n          status: \"running\",\n        },\n        { id: \"test\", title: \"Run the sync tests\", status: \"queued\" },\n      ]}\n    />\n    <Plan\n      label=\"Failed plan\"\n      heading=\"Plan\"\n      summary=\"1 of 2 steps done · 1 failed\"\n      defaultOpen\n      items={[\n        { id: \"read\", title: \"Read the checkout settings\", status: \"done\" },\n        { id: \"test\", title: \"Run the deploy check\", status: \"error\" },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "PromptInput": [
    {
      "name": "Composer",
      "code": "export const Composer = () => {\n  const [value, setValue] = useState(\"\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([\n    { id: \"brief\", label: \"brief.pdf\" },\n  ]);\n  const [sent, setSent] = useState<string | null>(null);\n\n  return (\n    <div className=\"flex w-full max-w-2xl flex-col gap-2\">\n      <PromptInput\n        label=\"Message\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setSent(value.trim() || \"attachment only\");\n          setValue(\"\");\n          setAttachments([]);\n        }}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {sent ? `Sent: ${sent}` : \"An attachment can be sent without text.\"}\n      </Text>\n    </div>\n  );\n};"
    },
    {
      "name": "ComposerGenerating",
      "code": "export const ComposerGenerating = () => {\n  const [value, setValue] = useState(\"Summarize the battery research\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([\n    { id: \"brief\", label: \"brief.pdf\" },\n  ]);\n  const [generating, setGenerating] = useState(true);\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"Message\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => setGenerating(true)}\n        onStop={() => setGenerating(false)}\n        state={generating ? \"generating\" : \"idle\"}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\">\n        {generating ? \"Generating: press Stop to return to idle.\" : \"Stopped: Send is back.\"}\n      </Text>\n    </div>\n  );\n};"
    },
    {
      "name": "ComposerToolbar",
      "code": "export const ComposerToolbar = () => {\n  const [value, setValue] = useState(\"\");\n  const [model, setModel] = useState(MODELS[0]);\n  const [effort, setEffort] = useState(EFFORTS[1]);\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);\n  const [sent, setSent] = useState<string | null>(null);\n\n  const attach = () => {\n    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));\n    if (next) setAttachments((current) => [...current, next]);\n  };\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"Message\"\n        placeholder=\"Ask a question or describe a change…\"\n        submitLabel=\"Send\"\n        stopLabel=\"Stop generating\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setSent(`${value.trim() || \"attachment only\"} (${model}, ${effort})`);\n          setValue(\"\");\n          setAttachments([]);\n        }}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n        toolbar={\n          <Tooltip>\n            <TooltipTrigger\n              disabled={attachments.length >= FILES.length}\n              render={\n                <IconButton\n                  label=\"Attach files\"\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  onClick={attach}\n                  disabled={attachments.length >= FILES.length}\n                />\n              }\n            >\n              <PaperclipIcon />\n            </TooltipTrigger>\n            <TooltipContent>Attach files</TooltipContent>\n          </Tooltip>\n        }\n        toolbarEnd={\n          <>\n            <Menu>\n              <MenuTrigger\n                render={\n                  <Button\n                    variant=\"ghost\"\n                    size=\"sm\"\n                    className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  />\n                }\n              >\n                {`Model: ${model} · Effort: ${effort}`}\n              </MenuTrigger>\n              <MenuContent aria-label=\"Model and effort\">\n                <MenuGroup>\n                  <MenuGroupLabel>Model</MenuGroupLabel>\n                  {MODELS.map((item) => (\n                    <MenuItem key={item} onClick={() => setModel(item)}>\n                      {item}\n                    </MenuItem>\n                  ))}\n                </MenuGroup>\n                <MenuSeparator />\n                <MenuGroup>\n                  <MenuGroupLabel>Effort</MenuGroupLabel>\n                  {EFFORTS.map((item) => (\n                    <MenuItem key={item} onClick={() => setEffort(item)}>\n                      {item}\n                    </MenuItem>\n                  ))}\n                </MenuGroup>\n              </MenuContent>\n            </Menu>\n          </>\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {sent\n          ? `Sent: ${sent}`\n          : \"Attachments sit left in toolbar; model controls sit right before Send.\"}\n      </Text>\n    </div>\n  );\n};"
    },
    {
      "name": "ComposerQueue",
      "code": "export const ComposerQueue = () => {\n  const [value, setValue] = useState(\"\");\n  const [attachments, setAttachments] = useState<PromptInputAttachment[]>([]);\n  const [generating, setGenerating] = useState(true);\n  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([\n    {\n      id: \"queued-brief\",\n      text: \"Compare the battery claim with the launch brief\",\n      attachments: [{ id: \"brief\", label: \"brief.pdf\" }],\n    },\n  ]);\n  const [status, setStatus] = useState<string | null>(null);\n  const nextId = useRef(1);\n\n  const attach = () => {\n    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));\n    if (next) setAttachments((current) => [...current, next]);\n  };\n\n  const queue = () => {\n    const text = value.trim();\n    if (!text && attachments.length === 0) return;\n    const item: PromptInputQueuedItem = {\n      id: `queued-${nextId.current++}`,\n      text,\n      attachments: attachments.length > 0 ? attachments : undefined,\n    };\n    setQueued((current) => [...current, item]);\n    setValue(\"\");\n    setAttachments([]);\n    setStatus(`Queued: ${text || \"attachment only\"}`);\n  };\n\n  const edit = (id: string) => {\n    const item = queued.find((entry) => entry.id === id);\n    if (!item) return;\n    setValue(item.text);\n    setAttachments(item.attachments ?? []);\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(`Editing: ${item.text || \"attachment only\"}`);\n  };\n\n  const steer = (id: string) => {\n    const item = queued.find((entry) => entry.id === id);\n    if (!item) return;\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(`Steered: ${item.text || \"attachment only\"}`);\n  };\n\n  const remove = (id: string) => {\n    setQueued((current) => current.filter((entry) => entry.id !== id));\n    setStatus(\"Removed a queued message.\");\n  };\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-2\">\n      <PromptInput\n        label=\"Message\"\n        placeholder=\"Queue a follow-up while generating…\"\n        value={value}\n        onValueChange={setValue}\n        onSubmit={() => {\n          setStatus(`Sent: ${value.trim() || \"attachment only\"}`);\n          setValue(\"\");\n          setAttachments([]);\n          setGenerating(true);\n        }}\n        onStop={() => {\n          setGenerating(false);\n          setStatus(\"Stopped generating.\");\n        }}\n        state={generating ? \"generating\" : \"idle\"}\n        attachments={attachments}\n        onRemoveAttachment={(id) =>\n          setAttachments((current) => current.filter((item) => item.id !== id))\n        }\n        queued={queued}\n        onQueueAdd={queue}\n        onQueueEdit={edit}\n        onQueueSteer={steer}\n        onQueueRemove={remove}\n        toolbar={\n          <Tooltip>\n            <TooltipTrigger\n              disabled={attachments.length >= FILES.length}\n              render={\n                <IconButton\n                  label=\"Attach files\"\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  className=\"text-content-navigation hover:text-content-primary focus-visible:text-content-primary\"\n                  onClick={attach}\n                  disabled={attachments.length >= FILES.length}\n                />\n              }\n            >\n              <PaperclipIcon />\n            </TooltipTrigger>\n            <TooltipContent>Attach files</TooltipContent>\n          </Tooltip>\n        }\n      />\n      <Text as=\"p\" size=\"body-sm\" tone=\"secondary\" role=\"status\">\n        {status ??\n          (generating\n            ? \"Type a follow-up and press Enter to queue it while generating.\"\n            : \"Stopped: Send is back.\")}\n      </Text>\n    </div>\n  );\n};"
    },
    {
      "name": "ComposerError",
      "code": "export const ComposerError = () => {\n  const [value, setValue] = useState(\"Summarize the release notes\");\n  const [error, setError] = useState<string | undefined>(\n    \"The message could not be sent. Try again.\",\n  );\n\n  return (\n    <div className=\"w-full max-w-md\">\n      <PromptInput\n        label=\"Message\"\n        value={value}\n        onValueChange={(next) => {\n          setValue(next);\n          setError(undefined);\n        }}\n        onSubmit={() => setError(\"The message could not be sent. Try again.\")}\n        error={error}\n      />\n    </div>\n  );\n};"
    },
    {
      "name": "ComposerDisabled",
      "code": "export const ComposerDisabled = () => (\n  <div className=\"w-full max-w-md\">\n    <PromptInput\n      label=\"Message\"\n      value=\"Summarize the release notes\"\n      onValueChange={() => {}}\n      onSubmit={() => {}}\n      disabled\n    />\n  </div>\n);"
    }
  ],
  "Questionnaire": [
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
  ],
  "Reasoning": [
    {
      "name": "ReasoningSteps",
      "code": "export const ReasoningSteps = () => {\n  const [open, setOpen] = useState(true);\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-1\">\n      <Reasoning\n        title=\"Thinking through the fix\"\n        status=\"thinking\"\n        preview={\"Identify the failed banner state.\"}\n        open={open}\n        onOpenChange={setOpen}\n        steps={[\n          {\n            id: \"hook\",\n            text: \"The failure banner already receives the failed sync state.\",\n          },\n          {\n            id: \"retry\",\n            text: \"The hook exposes a retry callback, so the banner can reuse it.\",\n          },\n        ]}\n      />\n      <Reasoning\n        title={\"Thought for 3\\u00a0seconds\"}\n        status=\"done\"\n        preview={\"Reuse the existing retry callback.\"}\n        defaultOpen\n        steps={[\n          { id: \"reuse\", text: \"Reuse the existing retry callback without new request state.\" },\n          { id: \"test\", text: \"Add one test for the click path.\" },\n        ]}\n      />\n    </div>\n  );\n};"
    }
  ],
  "Sources": [
    {
      "name": "CitedSources",
      "code": "export const CitedSources = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-4\">\n    <p className=\"text-body-md text-content-primary\">\n      Cold-weather range{\" \"}\n      <InlineCitation\n        label=\"Source 1: wrenfield.com\"\n        domain=\"wrenfield.com\"\n        title=\"E-bike battery life and health\"\n      >\n        1\n      </InlineCitation>{\" \"}\n      is the strongest angle;{\" \"}\n      <InlineCitation\n        label=\"Source 2: ebike-review.com\"\n        domain=\"ebike-review.com\"\n        title=\"Cold-weather range test\"\n      >\n        2\n      </InlineCitation>{\" \"}\n      covers winter riding.\n    </p>\n    <Sources\n      heading=\"Sources\"\n      label=\"Cited sources\"\n      items={[\n        {\n          id: \"wrenfield\",\n          title: \"E-bike battery life and health: the 2026 buyer guide\",\n          domain: \"wrenfield.com\",\n          href: \"https://wrenfield.com/battery-guide\",\n        },\n        {\n          id: \"review\",\n          title: \"Cold-weather range test\",\n          domain: \"ebike-review.com\",\n          href: \"https://ebike-review.com/cold-weather-range\",\n        },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "StackTrace": [
    {
      "name": "ErrorFrames",
      "code": "export const ErrorFrames = () => (\n  <div className=\"w-full max-w-lg\">\n    <StackTrace\n      label=\"Stack trace for sync\"\n      error=\"TypeError: Cannot read properties of undefined (reading 'sync')\"\n      frames={FRAMES}\n    />\n  </div>\n);"
    }
  ],
  "StatusIndicator": [
    {
      "name": "Status",
      "code": "export const Status = () => (\n  <DemoPlayback>\n    <div className=\"flex flex-col gap-3\">\n      <StatusIndicator variant=\"dots\" label=\"Assistant is thinking\" />\n      <StatusIndicator variant=\"shimmer\" label=\"Thinking about your request…\" />\n      <StatusIndicator variant=\"ticker\" label=\"Working 3s\" state=\"working\" />\n      <StatusIndicator variant=\"phase\" label=\"Reading 3 sources\" state=\"working\" />\n      <StatusIndicator variant=\"ticker\" label=\"Worked for 12s\" state=\"done\" />\n      <StatusIndicator variant=\"phase\" label=\"The request failed\" state=\"error\" />\n    </div>\n  </DemoPlayback>\n);"
    }
  ],
  "StreamingText": [
    {
      "name": "Streaming",
      "code": "export const Streaming = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-4\">\n    <StreamingText\n      variant=\"fade\"\n      blocks={[\n        \"Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.\",\n        \"Prompt volumes exceed 5,000 a week, so it is a good one to focus on.\",\n      ]}\n    />\n    <StreamingText variant=\"caret\" text=\"I pulled the top 25 videos\" streaming />\n    <StreamingText variant=\"typewriter\" text=\"I can help with that. Let me pull the numbers.\" />\n    <StreamingText\n      variant=\"blur-in\"\n      text=\"Battery life is the strongest angle, and it drives 40% of buyer questions.\"\n      streaming\n    />\n    <StreamingText\n      variant=\"markdown\"\n      segments={[\n        { id: \"lead\", content: \"The strongest angle is \" },\n        { id: \"commit\", content: \"battery life\", emphasis: true },\n        { id: \"tail\", content: \" — it drives 40% of buyer questions.\" },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "Subagent": [
    {
      "name": "DelegatedWork",
      "code": "export const DelegatedWork = () => (\n  <div className=\"flex w-full max-w-lg flex-col gap-1\">\n    <Subagent\n      title=\"Audit the auth middleware\"\n      status=\"running\"\n      meta=\"Explore agent · 4 tool calls\"\n      defaultOpen\n    >\n      <p className=\"text-body-sm text-content-secondary\">\n        Found two unchecked redirect handlers; checking the session cookie rotation next.\n      </p>\n    </Subagent>\n    <Subagent\n      title=\"Review retry classification\"\n      status=\"done\"\n      meta=\"Reviewer agent · 2 tool calls\"\n    >\n      <p className=\"text-body-sm text-content-secondary\">\n        Retries only idempotent requests; the classification matches the existing helper.\n      </p>\n    </Subagent>\n    <Subagent title=\"Draft the changelog entry\" status=\"queued\" meta=\"Docs agent\" />\n  </div>\n);"
    }
  ],
  "Suggestion": [
    {
      "name": "StarterPrompts",
      "code": "export const StarterPrompts = () => {\n  const [picked, setPicked] = useState<string | null>(null);\n  return (\n    <div className=\"flex w-full max-w-lg flex-col gap-3\">\n      <Suggestion\n        label=\"Suggested prompts\"\n        title=\"Try a prompt\"\n        items={ITEMS}\n        onSelect={(item) => setPicked(item.label)}\n      />\n      <p role=\"status\" className=\"min-h-5 text-body-sm text-content-secondary\">\n        {picked ? `Picked: ${picked}` : \"Pick a suggestion to start.\"}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Task": [
    {
      "name": "RefactorChecklist",
      "code": "export const RefactorChecklist = () => (\n  <div className=\"w-full max-w-lg\">\n    <Task\n      label=\"Refactor tasks\"\n      heading=\"Refactor sync pipeline\"\n      items={[\n        { id: \"read\", title: \"Read the sync helper\", status: \"done\", file: \"src/lib/sync.ts\" },\n        {\n          id: \"retry\",\n          title: \"Route fetches through retry\",\n          status: \"done\",\n          file: \"src/lib/sync.ts\",\n        },\n        {\n          id: \"hook\",\n          title: \"Update the sync hook\",\n          status: \"running\",\n          file: \"src/hooks/useSync.ts\",\n          meta: \"1 file\",\n        },\n        {\n          id: \"test\",\n          title: \"Add a regression test\",\n          status: \"queued\",\n          file: \"src/lib/sync.test.ts\",\n        },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "Terminal": [
    {
      "name": "TerminalRuns",
      "code": "export const TerminalRuns = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-3\">\n    <Terminal\n      label=\"Test run\"\n      command=\"pnpm test src/sync\"\n      status=\"running\"\n      streaming\n      output={\"RUN  v3.2.4 /app\\n✓ retries a failed sync\"}\n    />\n    <Terminal label=\"Build command\" command=\"pnpm build\" status=\"done\" output={\"✓ built in 1.2s\"} />\n  </div>\n);"
    }
  ],
  "TestResults": [
    {
      "name": "TestRun",
      "code": "export const TestRun = () => (\n  <div className=\"w-full max-w-lg\">\n    <TestResults\n      label=\"Sync test suite\"\n      heading=\"Sync tests\"\n      summary=\"2 passed · 1 failed · 1 skipped\"\n      items={[\n        { id: \"retry\", name: \"retries a failed sync\", status: \"passed\", duration: \"8ms\" },\n        {\n          id: \"banner\",\n          name: \"renders a sync banner\",\n          status: \"failed\",\n          duration: \"14ms\",\n          failure: \"Expected the retry button to say “Saved”\\nReceived “Sync failed”\",\n        },\n        { id: \"empty\", name: \"hides the banner when idle\", status: \"skipped\" },\n        { id: \"queue\", name: \"queues a follow-up\", status: \"running\" },\n      ]}\n    />\n  </div>\n);"
    }
  ],
  "ToolCall": [
    {
      "name": "ToolCalls",
      "code": "export const ToolCalls = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-2\">\n    <ToolCall title=\"Searched the web\" status=\"done\" meta=\"12 results\" defaultOpen>\n      <ul className=\"flex flex-col gap-2\">\n        <li>\n          <b className=\"text-label-md text-content-primary\">wrenfield.com</b> — Battery life guide\n        </li>\n        <li>\n          <b className=\"text-label-md text-content-primary\">ebike-review.com</b> — Range in cold\n          weather\n        </li>\n        <li>\n          <b className=\"text-label-md text-content-primary\">reddit.com</b> — r/ebikes battery thread\n        </li>\n      </ul>\n    </ToolCall>\n    <ToolCall title=\"Scrubbing YouTube videos\" status=\"running\" meta=\"3 sources\">\n      <p>Reading titles and captions from 3 videos.</p>\n    </ToolCall>\n  </div>\n);"
    }
  ],
  "ToolTimeline": [
    {
      "name": "ToolTimeline",
      "code": "export const ToolTimeline = () => (\n  <DemoPlayback>\n    <ToolTimelineRoot\n      label=\"Tool activity\"\n      heading=\"Running 2 tools\"\n      className=\"max-w-md\"\n      items={[\n        { id: \"brainstorm\", title: \"Brainstorm capabilities\", status: \"done\" },\n        {\n          id: \"youtube\",\n          title: \"Scrubbing YouTube videos\",\n          status: \"running\",\n          meta: \"3 files\",\n        },\n        { id: \"draft\", title: \"Writing capabilities\", status: \"queued\" },\n      ]}\n    />\n  </DemoPlayback>\n);"
    }
  ],
  "Trace": [
    {
      "name": "TraceSteps",
      "code": "export const TraceSteps = () => (\n  <div className=\"flex w-full max-w-md flex-col gap-1\">\n    <Trace title=\"Read the sync hook\" status=\"done\" meta=\"12 lines\" defaultOpen>\n      <p>\n        The hook already tracks pending and failed states, so the failure banner can call its retry\n        callback directly.\n      </p>\n    </Trace>\n    <Trace title=\"Running the sync tests\" status=\"running\" meta=\"2 suites\" />\n    <Trace title=\"Waiting to update the changelog\" status=\"queued\" />\n  </div>\n);"
    }
  ],
  "WorkLog": [
    {
      "name": "WorkLogStates",
      "code": "export const WorkLogStates = () => (\n  <div className=\"flex w-full max-w-lg flex-col gap-4\">\n    <WorkLog\n      status=\"running\"\n      title=\"Running pnpm test src/retry\"\n      meta=\"2s elapsed\"\n      announcement=\"Work started\"\n    >\n      <ReasoningRows />\n    </WorkLog>\n    <WorkLog status=\"done\" title=\"Worked for 3s\" meta=\"3 thoughts · 5 tools\">\n      <ReasoningRows />\n    </WorkLog>\n    <WorkLog status=\"error\" title=\"Failed after 2s\" meta=\"3 thoughts · 5 tools\">\n      <ReasoningRows />\n      <ToolCall\n        title=\"Run\"\n        summary=\"pnpm test src/retry\"\n        meta=\"1 failed\"\n        status=\"error\"\n        defaultOpen\n      >\n        <pre className=\"font-mono text-body-sm whitespace-pre-wrap\">\n          Expected 2 retries, received 3\n        </pre>\n      </ToolCall>\n    </WorkLog>\n    <WorkLog status=\"stopped\" title=\"Stopped after 2s\" meta=\"3 thoughts · 5 tools\">\n      <ReasoningRows />\n    </WorkLog>\n  </div>\n);"
    }
  ],
  "Menu": [
    {
      "name": "Basic",
      "code": "export const Basic = () => {\n  const [last, setLast] = useState(\"Nothing selected\");\n  return (\n    <div className=\"flex items-center gap-3\">\n      <Menu>\n        <MenuTrigger render={<Button variant=\"tonal\" />}>More actions</MenuTrigger>\n        <MenuContent>\n          <MenuItem onClick={() => setLast(\"Rename\")}>Rename</MenuItem>\n          <MenuItem onClick={() => setLast(\"Copy link\")}>Copy link</MenuItem>\n          <MenuSeparator />\n          <MenuItem onClick={() => setLast(\"Delete\")}>Delete</MenuItem>\n        </MenuContent>\n      </Menu>\n      <span className=\"text-body-sm text-content-secondary\">Last: {last}</span>\n    </div>\n  );\n};"
    },
    {
      "name": "Grouped",
      "code": "export const Grouped = () => (\n  <Menu>\n    <MenuTrigger render={<Button variant=\"outlined\" />}>Project settings</MenuTrigger>\n    <MenuContent>\n      <MenuGroup>\n        <MenuGroupLabel>General</MenuGroupLabel>\n        <MenuItem>Rename</MenuItem>\n        <MenuItem>Archive</MenuItem>\n      </MenuGroup>\n      <MenuSeparator />\n      <MenuGroup>\n        <MenuGroupLabel>Danger zone</MenuGroupLabel>\n        <MenuItem>Delete</MenuItem>\n      </MenuGroup>\n    </MenuContent>\n  </Menu>\n);"
    }
  ],
  "Sidebar": [
    {
      "name": "Collapsible",
      "code": "export const Collapsible = () => {\n  const [open, setOpen] = useState(true);\n  const [width, setWidth] = useState(232);\n  const [activeId, setActiveId] = useState(\"digest\");\n\n  return (\n    <div className=\"flex w-full max-w-2xl flex-col gap-2\">\n      <Sidebar\n        open={open}\n        width={width}\n        onWidthChange={setWidth}\n        resizeLabel=\"Resize sidebar\"\n        className=\"h-80 overflow-hidden rounded-lg border border-border-default\"\n        panel={\n          <SidebarPanel>\n            <SidebarHeader>\n              <span className=\"min-w-0 flex-1 truncate text-headline-md text-content-primary\">\n                Workspace\n              </span>\n              <Button variant=\"ghost\" size=\"sm\" onClick={() => setOpen(false)}>\n                Hide\n              </Button>\n            </SidebarHeader>\n            <div className=\"px-3 pb-1\">\n              <Button\n                variant=\"ghost\"\n                size=\"sm\"\n                className=\"h-10 w-full justify-start px-2 text-body-md text-content-navigation hover:text-content-primary\"\n              >\n                New chat\n              </Button>\n            </div>\n            <SidebarList label=\"Conversations\">\n              <p className=\"px-3 pb-1 pt-3 text-body-sm text-content-navigation\">Recent</p>\n              <ul className=\"flex flex-col gap-0.5\">\n                {CONVERSATIONS.map((conversation) => (\n                  <SidebarItem\n                    key={conversation.id}\n                    itemId={conversation.id}\n                    title={conversation.title}\n                    active={conversation.id === activeId}\n                    onSelect={() => setActiveId(conversation.id)}\n                  />\n                ))}\n              </ul>\n            </SidebarList>\n            <SidebarFooter>\n              <p className=\"px-2 text-body-sm text-content-navigation\">Local demo</p>\n            </SidebarFooter>\n          </SidebarPanel>\n        }\n        rail={\n          <SidebarRail>\n            <Button\n              variant=\"ghost\"\n              size=\"sm\"\n              className=\"size-10 p-0\"\n              aria-label=\"Expand sidebar\"\n              onClick={() => setOpen(true)}\n            >\n              »\n            </Button>\n          </SidebarRail>\n        }\n      >\n        <div className=\"flex h-full items-center justify-center p-6 text-body-sm text-content-secondary\">\n          Main content\n        </div>\n      </Sidebar>\n      <p role=\"status\" className=\"text-body-sm text-content-secondary\">\n        {open ? `Expanded at ${width}px` : \"Collapsed to icon rail\"}\n      </p>\n    </div>\n  );\n};"
    }
  ],
  "Tabs": [
    {
      "name": "Filled",
      "code": "export const Filled = () => (\n  <Tabs defaultValue=\"daily\" variant=\"filled\">\n    <TabsList>\n      <TabsTrigger value=\"daily\">Daily work</TabsTrigger>\n      <TabsTrigger value=\"weekly\">Weekly reports</TabsTrigger>\n    </TabsList>\n    <TabsContent value=\"daily\">Three tasks today, two done.</TabsContent>\n    <TabsContent value=\"weekly\">12 items completed this week, 3 more than last week.</TabsContent>\n  </Tabs>\n);"
    },
    {
      "name": "Underlined",
      "code": "export const Underlined = () => (\n  <Tabs defaultValue=\"overview\" variant=\"underlined\">\n    <TabsList>\n      <TabsTrigger value=\"overview\">Overview</TabsTrigger>\n      <TabsTrigger value=\"members\">Members</TabsTrigger>\n      <TabsTrigger value=\"settings\">Settings</TabsTrigger>\n    </TabsList>\n    <TabsContent value=\"overview\">Project overview.</TabsContent>\n    <TabsContent value=\"members\">Member list.</TabsContent>\n    <TabsContent value=\"settings\">Project settings.</TabsContent>\n  </Tabs>\n);"
    }
  ],
  "Dialog": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <Dialog>\n    <DialogTrigger render={<Button variant=\"tonal\" />}>Open dialog</DialogTrigger>\n    <DialogContent>\n      <DialogTitle>About bdesign</DialogTitle>\n      <DialogDescription>\n        bdesign keeps tokens, component contracts, and documentation in one repository and verifies\n        with a single command that they have not drifted.\n      </DialogDescription>\n      <DialogFooter>\n        <DialogClose render={<Button variant=\"text\" />}>Close</DialogClose>\n      </DialogFooter>\n    </DialogContent>\n  </Dialog>\n);"
    },
    {
      "name": "Destructive",
      "code": "export const Destructive = () => (\n  <Dialog>\n    <DialogTrigger render={<Button variant=\"text\" />}>Delete project</DialogTrigger>\n    <DialogContent>\n      <DialogTitle>Delete this project?</DialogTitle>\n      <DialogDescription>\n        This cannot be undone. Tasks in the project are deleted too.\n      </DialogDescription>\n      <DialogFooter>\n        <DialogClose render={<Button variant=\"text\" />}>Cancel</DialogClose>\n        <Button variant=\"filled\">Delete</Button>\n      </DialogFooter>\n    </DialogContent>\n  </Dialog>\n);"
    }
  ],
  "HoverCard": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <div className=\"flex items-center gap-3\">\n    <HoverCard>\n      <HoverCardTrigger render={<Button variant=\"outlined\" />}>View definition</HoverCardTrigger>\n      <HoverCardContent className=\"w-72 p-3\">\n        <p className=\"text-label-sm text-content-primary\">HoverCard</p>\n        <p className=\"mt-1 text-body-sm text-content-secondary\">\n          Shows supporting information on hover or focus; the pointer can move into the card to keep\n          reading or use its links and buttons.\n        </p>\n      </HoverCardContent>\n    </HoverCard>\n    <span className=\"text-body-sm text-content-secondary\">\n      Hover or focus to view the definition\n    </span>\n  </div>\n);"
    },
    {
      "name": "Interactive",
      "code": "export const Interactive = () => {\n  const [follows, setFollows] = useState(0);\n  return (\n    <div className=\"flex items-center gap-3\">\n      <HoverCard>\n        <HoverCardTrigger render={<Button variant=\"tonal\" />}>View contributors</HoverCardTrigger>\n        <HoverCardContent side=\"bottom\" align=\"start\" sideOffset={8} className=\"w-72 p-3\">\n          <p className=\"text-label-sm text-content-primary\">wrenfield</p>\n          <p className=\"mt-1 text-body-sm text-content-secondary\">\n            Maintains bdesign&apos;s token pipeline and docs site; recently contributed 12\n            components.\n          </p>\n          <Button\n            variant=\"text\"\n            size=\"sm\"\n            className=\"mt-2\"\n            onClick={() => setFollows((count) => count + 1)}\n          >\n            Follow ({follows})\n          </Button>\n        </HoverCardContent>\n      </HoverCard>\n      <span className=\"text-body-sm text-content-secondary\">Followed {follows} times</span>\n    </div>\n  );\n};"
    }
  ],
  "ProgressiveBlur": [
    {
      "name": "ScrollingEdge",
      "code": "export const ScrollingEdge = () => {\n  const [edge, setEdge] = useState<\"top\" | \"bottom\">(\"top\");\n\n  return (\n    <div className=\"flex w-full max-w-md flex-col gap-3\">\n      <div className=\"flex gap-2\">\n        <Button\n          variant={edge === \"top\" ? \"tonal\" : \"ghost\"}\n          size=\"sm\"\n          aria-pressed={edge === \"top\"}\n          onClick={() => setEdge(\"top\")}\n        >\n          Top blur\n        </Button>\n        <Button\n          variant={edge === \"bottom\" ? \"tonal\" : \"ghost\"}\n          size=\"sm\"\n          aria-pressed={edge === \"bottom\"}\n          onClick={() => setEdge(\"bottom\")}\n        >\n          Bottom blur\n        </Button>\n      </div>\n      <div className=\"h-52 overflow-hidden rounded-lg border border-border-default bg-surface-default\">\n        <div className=\"h-full overflow-y-auto text-body-md text-content-primary\">\n          {edge === \"top\" ? <ProgressiveBlur edge=\"top\" placement=\"sticky\" /> : null}\n          <div className=\"flex flex-col gap-3 px-4 pt-16 pb-16\">\n            {LINES.map((line) => (\n              <p key={line}>{line}</p>\n            ))}\n          </div>\n          {edge === \"bottom\" ? <ProgressiveBlur edge=\"bottom\" placement=\"sticky\" /> : null}\n        </div>\n      </div>\n    </div>\n  );\n};"
    }
  ],
  "Tooltip": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <div className=\"flex items-center gap-3\">\n    <Tooltip>\n      <TooltipTrigger render={<IconButton label=\"Copy\" variant=\"ghost\" size=\"sm\" />}>\n        <CopyIcon />\n      </TooltipTrigger>\n      <TooltipContent>Copy</TooltipContent>\n    </Tooltip>\n    <span className=\"text-body-sm text-content-secondary\">\n      Hover or focus the icon to see its hint\n    </span>\n  </div>\n);"
    },
    {
      "name": "Group",
      "code": "export const Group = () => (\n  <TooltipProvider>\n    <div className=\"flex items-center gap-1\">\n      <Tooltip>\n        <TooltipTrigger render={<IconButton label=\"Copy\" variant=\"ghost\" size=\"sm\" />}>\n          <CopyIcon />\n        </TooltipTrigger>\n        <TooltipContent>Copy</TooltipContent>\n      </Tooltip>\n      <Tooltip>\n        <TooltipTrigger render={<IconButton label=\"Regenerate\" variant=\"ghost\" size=\"sm\" />}>\n          <RefreshIcon />\n        </TooltipTrigger>\n        <TooltipContent>Regenerate</TooltipContent>\n      </Tooltip>\n    </div>\n  </TooltipProvider>\n);"
    }
  ],
  "Progress": [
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
  ],
  "Skeleton": [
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
  ],
  "Toast": [
    {
      "name": "Basic",
      "code": "export const Basic = () => (\n  <ToastProvider>\n    <ToastTrigger />\n  </ToastProvider>\n);"
    }
  ]
};
