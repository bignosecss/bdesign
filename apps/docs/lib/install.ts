/** Package managers offered for every component installation command. */
export const packageManagers = ["pnpm", "npm", "yarn", "bun"] as const;

export type PackageManager = (typeof packageManagers)[number];

const runners: Record<PackageManager, string> = {
  pnpm: "pnpm dlx shadcn@latest add",
  npm: "npx shadcn@latest add",
  yarn: "yarn dlx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
};

/** CLI `add` command for one registry entry with the chosen package manager. */
export function addCommand(manager: PackageManager, slug: string): string {
  return `${runners[manager]} @bdesign/${slug}`;
}

/** One source or style file shown in the Manual installation tab. */
export type InstallCodeFile = {
  /** Install path relative to the project root, e.g. `components/ui/button.tsx`. */
  path: string;
  /** Plain source text rendered in the code frame and passed to the copy button. */
  code: string;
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
