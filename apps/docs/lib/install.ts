/** Package managers offered for every component installation command. */
export const packageManagers = ["pnpm", "npm", "yarn", "bun"] as const;

export type PackageManager = (typeof packageManagers)[number];

/** One source or style file shown in the Manual installation tab. */
export type InstallCodeFile = {
  /** Install path relative to the project root, e.g. `components/ui/button.tsx`. */
  path: string;
  /** Plain text passed to the copy button. */
  code: string;
  /** Build-time Shiki HTML rendered inside the code frame. */
  html: string;
};

/** Registry data derived for one component page. */
export type InstallationData = {
  slug: string;
  /** CLI `add` command per package manager. */
  cliCommands: Record<PackageManager, string>;
  /** Manual dependency install command per package manager. */
  dependencyCommands: Record<PackageManager, string>;
  /** Sorted union of the transitive closure's npm dependencies. */
  dependencies: string[];
  /** Source files, dependencies first and the component itself last. */
  files: { path: string; code: string }[];
  /** Stylesheet prerequisites derived from the registry and source CSS files. */
  styles: { path: string; code: string }[];
  /** True when the closure includes the registry `chat-styles` item. */
  usesChatStyles: boolean;
};
