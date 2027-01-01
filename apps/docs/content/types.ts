/**
 * Content contract for the docs site.
 *
 * `content/en/*.json` and `content/zh-CN/*.json` hold the same files with the
 * same key structure. English is the default locale; Chinese preserves the
 * copy that lived in the app before the bilingual split. Values owned by a
 * translation lane are `"TODO_EN"` until filled; `scripts/check-translations.mjs`
 * counts them and fails while any remain.
 *
 * Ownership:
 *   U2 — ui.json, routes.json
 *   T1 — home.json, docs.json, getting-started.json, foundations.json,
 *        patterns.json, resources.json, showcase.json
 *   T2 — components.json, a11y.json, vocabulary.json (plus *.demo.en.tsx)
 *
 * Inline text supports `code spans` and [links](/docs/...) in prose strings;
 * links use English logical routes (without /zh) and are localized when rendered.
 */

export type RouteKind =
  | "home"
  | "docs"
  | "foundation-index"
  | "foundation"
  | "component-index"
  | "component"
  | "pattern"
  | "ai-pattern"
  | "resource"
  | "template-index"
  | "template";

export type RouteTocItem = { id: string; label: string };

export type RouteMeta = {
  kind: RouteKind;
  /** Short page title used in <title>; unique across both locales. */
  title: string;
  /** Visible H1 when it differs from the metadata title. */
  heading?: string;
  /** Meta description, OG description, JSON-LD description and visible page lead. */
  description: string;
  /** Sidebar, breadcrumb and pager label for the route. */
  navLabel: string;
  slug?: string;
  /** Short listing hint (foundations index). */
  hint?: string;
  /** Page section outline; component routes derive theirs from sectionLabels. */
  toc?: RouteTocItem[];
};

export type RoutesContent = {
  labels: {
    docs: string;
    components: string;
    aiElements: string;
    aiPatterns: string;
    foundations: string;
    resources: string;
    templates: string;
  };
  primaryNav: {
    id: "docs" | "components" | "foundations" | "templates";
    label: string;
    href: string;
  }[];
  sidebar: { id: string; label: string; routes: string[] }[];
  pagerOrder: string[];
  sectionLabels: {
    installation: string;
    usage: string;
    examples: string;
    whenToUse: string;
    whenNotToUse: string;
    variants: string;
    sizes: string;
    tones: string;
    states: string;
    parts: string;
    props: string;
    tokens: string;
    accessibility: string;
    vocabulary: string;
    doDont: string;
    interaction: string;
    recording: string;
    patterns: string;
  };
  routes: Record<string, RouteMeta>;
};

export type ComponentOverlay = {
  description: string;
  /** One-line registry and catalog description; at most 80 characters. */
  registryDescription: string;
  whenToUse: string;
  whenNotToUse: { case: string; useInstead: string }[];
  variants?: Record<string, string>;
  sizes?: Record<string, string>;
  tones?: Record<string, string>;
  states?: Record<string, string>;
  parts?: Record<string, string>;
  example?: string;
  counterExample?: string;
  /** Localized display copy for the registry `limits` map; registry/meta stay unchanged. */
  limits?: Record<string, string | number | boolean>;
  /** Localized display defaults for props whose source default is locale-specific. */
  propDefaults?: Record<string, string>;
  extras?: {
    interaction?: { heading: string; items: string[] };
    recording?: {
      heading: string;
      description: string;
      videoLabel: string;
      videoCaption: string;
    };
  };
};

export type ComponentsContent = Record<string, ComponentOverlay>;

export type A11yNote = { keyboard: string[]; semantics: string[] };
export type A11yContent = Record<string, A11yNote>;

export type VocabularyTerm = {
  id: string;
  component: string;
  term: string;
  aliases: string[];
  category: string;
  description: string;
  note: string;
  sayThis: string;
  impl: string;
  related: string[];
  buildWith: string[];
  wide?: boolean;
};

export type VocabularyContent = {
  categories: { id: string; label: string }[];
  terms: VocabularyTerm[];
};

export type PatternsContent = {
  examplesHeading: string;
  forms: { demos: Record<string, string> };
  feedback: { demos: Record<string, string> };
};

export type AiPatternLinkTarget =
  | { kind: "component"; name: string }
  | { kind: "pattern"; slug: string }
  | { kind: "route"; href: string };

export type AiPatternElement = {
  /** Published registry component name, e.g. "StatusIndicator". */
  component: string;
  /** What the component does in this scenario. */
  role: string;
};

export type AiPatternDecision = {
  title: string;
  body: string;
};

export type AiPatternState = {
  state: string;
  trigger: string;
  copy: string;
};

export type AiPatternAvoid = {
  case: string;
  alternative: string;
  target: AiPatternLinkTarget;
};

export type AiPattern = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  /** Exported demo component name in ai-<slug>.demo.tsx. */
  demoName: string;
  elements: AiPatternElement[];
  decisions: AiPatternDecision[];
  states: AiPatternState[];
  whenToUse: string;
  whenNotToUse: AiPatternAvoid[];
  related: string[];
};

export type AiPatternsContent = {
  labels: {
    openPattern: string;
    openPatternAria: string;
    demoHeading: string;
    elementsHeading: string;
    statesHeading: string;
    stateColumn: string;
    triggerColumn: string;
    copyColumn: string;
    statesCaption: string;
    decisionsHeading: string;
    whenToUseHeading: string;
    whenNotToUseHeading: string;
    useInstead: string;
    relatedHeading: string;
    replay: string;
    replayAria: string;
    play: string;
    next: string;
    reducedMotionNote: string;
    stageAria: string;
  };
  patterns: AiPattern[];
};

export type ShowcaseContent = {
  action: {
    label: string;
    linkLabel: string;
    buttons: { draft: string; export: string };
    status: { draft: string; export: string; idle: string };
    pin: { pin: string; unpin: string };
    filters: string[];
    statusLine: string;
  };
  form: {
    label: string;
    linkLabel: string;
    email: {
      label: string;
      placeholder: string;
      required: string;
      invalid: string;
    };
    priority: {
      label: string;
      placeholder: string;
      options: string[];
      ariaLabel: string;
    };
  };
  overlay: {
    label: string;
    linkLabel: string;
    toastButton: string;
    toast: { title: string; description: string };
    dialog: { trigger: string; title: string; description: string; close: string };
    menu: { trigger: string; rename: string; copyLink: string; remove: string };
    initial: string;
    lastSelected: string;
  };
  feedback: {
    label: string;
    linkLabel: string;
    tabsAria: string;
    tabs: { progress: string; loading: string };
    progressLabel: string;
    ringLabel: string;
    loadingText: string;
  };
  token: {
    label: string;
    linkLabel: string;
    copyAria: string;
    typeCopyAria: string;
    copiedStatus: string;
    failedStatus: string;
    typeSamples: { display: string; headline: string; body: string; code: string };
  };
  workspace: {
    label: string;
    linkLabel: string;
    taskTitle: string;
    taskMeta: string;
    statusOpen: string;
    statusDone: string;
    markDoneLabel: string;
    reopenLabel: string;
    statusOpenLine: string;
    statusDoneLine: string;
    members: {
      id: string;
      name: string;
      fallback: string;
      statusLabel: string;
      statusTone: "success" | "warning";
      note: string;
      role: string;
    }[];
  };
  promptComposer: {
    label: string;
    badge: string;
    linkLabel: string;
    input: {
      label: string;
      placeholder: string;
      submitLabel: string;
      stopLabel: string;
      keyboardHint: string;
      addAttachmentLabel: string;
    };
    context: {
      label: string;
      title: string;
      usageLabel: string;
      breakdownLabel: string;
      used: number;
      limit: number;
      items: { id: string; label: string; tokens: number }[];
    };
    selector: {
      label: string;
      modelLabel: string;
      effortLabel: string;
      models: { id: string; label: string }[];
      efforts: { id: string; label: string }[];
    };
    attachments: { id: string; label: string }[];
    turns: {
      id: string;
      user: string;
      files?: string[];
      assistant: string;
      work?: { title: string; meta: string; step: string };
    }[];
    suggestions: { id: string; label: string; prompt: string; reply: string }[];
    replies: { withFiles: string; fallback: string };
    conversationLabel: string;
    assistantLabel: string;
    copyActionLabel: string;
    jumpLabel: string;
    railLabel: string;
    suggestionsLabel: string;
    attachmentOnly: string;
  };
};

export type HomeContent = {
  hero: {
    versionLinkLabel: string;
    titleBefore: string;
    titleAccent: string;
    titleAfter: string;
    primaryAction: string;
    secondaryAction: string;
    installCommand: string;
    copyInstallAria: string;
  };
  templatePreview: {
    label: string;
    linkLabel: string;
    alt: string;
  };
  showcase: { title: string };
  principles: {
    title: string;
    scrollHint: string;
    items: { title: string; body: string }[];
  };
};

export type DocsIntroContent = {
  lead: string;
  howItWorks: {
    heading: string;
    lead: string;
    sourceNote: string;
    componentsNote: string;
    checkNote: string;
    note: string;
  };
  liveDemo: { heading: string; lead: string };
  introDemos: {
    field: { hint: string; linkLabel: string };
    toast: { hint: string; linkLabel: string };
    tabs: { hint: string; linkLabel: string };
  };
  start: {
    heading: string;
    lead: string;
    items: { href: string; title: string; body: string }[];
  };
};

export type GettingStartedCodeKey =
  | "registries"
  | "registryAdd"
  | "addComponent"
  | "usageSource"
  | "installNpm"
  | "usageNpm"
  | "tailwind";

export type GettingStartedCodeRef = { key: GettingStartedCodeKey; title: string };

export type GettingStartedStep = {
  id: string;
  label: string;
  body?: string;
  note?: string;
  after?: string;
  codes?: GettingStartedCodeRef[];
  verify?: boolean;
};

export type GettingStartedPath = {
  id: string;
  tab: string;
  sectionTitle: string;
  requirement: string;
  intro: string;
  steps: GettingStartedStep[];
};

export type GettingStartedContent = {
  before: {
    heading: string;
    items: { label: string; body: string }[];
  };
  pathsAria: string;
  channelNote: string;
  paths: {
    cli: GettingStartedPath;
    npm: GettingStartedPath;
  };
  usage: { usageSourceCode: string; usageCode: string };
  optional: {
    heading: string;
    items: {
      id: string;
      title: string;
      body: string;
      code?: GettingStartedCodeRef;
    }[];
  };
  next: {
    heading: string;
    items: { href: string; title: string; body: string }[];
  };
};

export type FoundationsContent = {
  layoutRule: string;
  color: {
    paletteHeading: string;
    lightColumnTitle: string;
    darkColumnTitle: string;
    contrastLightHeading: string;
    contrastDarkHeading: string;
    contrastHeadings: string[];
    pass: string;
    fail: string;
  };
  elevation: {
    note: string;
  };
  typography: {
    scaleHeading: string;
    ratioNote: string;
    sampleText: string;
    stackHeading: string;
    sansSample: string;
  };
  spacing: {
    scaleHeading: string;
    layoutHeading: string;
    layoutDescriptions: Record<
      "page-gutter" | "page-block" | "content-max-width" | "measure-prose" | "measure-prose-cjk",
      string
    >;
  };
  motion: {
    duration: string;
    delay: string;
    timingFunction: string;
    reducedMotion: string;
  };
};

export type DesignMdSectionKey =
  | "overview"
  | "colors"
  | "typography"
  | "layout"
  | "elevation"
  | "shapes"
  | "motion"
  | "voice"
  | "components"
  | "dos"
  | "appendix";

export type ChangelogEntry = {
  object: string;
  body: string;
  href?: string;
  mono?: boolean;
};

export type ChangelogGroup = {
  label: string;
  items: ChangelogEntry[];
};

export type ChangelogRelease = {
  version: string;
  date: string;
  title: string;
  lead: string;
  migration?: string[];
  groups: ChangelogGroup[];
  source: { href: string; label: string };
  compare?: { href: string; label: string };
};

export type ChangelogContent = {
  labels: {
    latest: string;
    migration: string;
    upgrade: string;
    newTabSuffix: string;
  };
  releases: ChangelogRelease[];
};

export type ResourcesContent = {
  designMd: {
    meta: string;
    copyFile: string;
    rawLink: string;
    character: string;
    sectionsHeading: string;
    sectionsIntro: string;
    sectionShort: Record<DesignMdSectionKey, string>;
    readerFileLabel: string;
    readerAria: string;
    yamlShort: string;
    yamlLong: string;
    yamlSr: string;
    appendixNote: string;
    compilesHeading: string;
    compilesBody: string;
    counts: {
      palette: string;
      semanticRoles: string;
      componentTokens: string;
      typeScale: string;
      spacing: string;
      rounded: string;
      motion: string;
    };
    checkedHeading: string;
    checkedBody: string;
    steps: string[];
    spacingNote: string;
    agentsHeading: string;
    agentsBody: string;
  };
  registry: {
    cliHeading: string;
    lead: string;
    registriesTitle: string;
    note: string;
    addTitle: string;
    links: string;
    componentsHeading: string;
    entriesCount: string;
    packageManager: string;
    filterLabel: string;
    filterPlaceholder: string;
    componentLabel: string;
    listAria: string;
    defaultLabel: string;
    installCommandLabel: string;
    openDocs: string;
    since: string;
    noResults: string;
    selectedStatus: string;
    copyCommandAria: string;
  };
};

export type TemplatesContent = {
  index: {
    card: {
      name: string;
      tagline: string;
      previewLabel: string;
    };
  };
  preview: {
    openLabel: string;
    sourceLabel: string;
    frameTitle: string;
    metaHeading: string;
    metaStackLabel: string;
    metaStackValue: string;
    metaScopeLabel: string;
    metaScopeValue: string;
    metaComponentsLabel: string;
    metaComponentsSuffix: string;
    metaSourceLabel: string;
    metaSourceValue: string;
    interactiveHeading: string;
    interactive: string[];
    notesHeading: string;
    notes: string[];
    componentsHeading: string;
    componentsAllLabel: string;
    components: string[];
  };
};
