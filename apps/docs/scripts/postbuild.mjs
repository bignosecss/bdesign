#!/usr/bin/env node
/** Index the static export for Pagefind and make GitHub Pages serve it as-is. */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const result = spawnSync("pnpm", ["exec", "pagefind", "--site", "out"], { stdio: "inherit" });
if (result.status !== 0) process.exit(result.status ?? 1);

writeFileSync("out/.nojekyll", "");
console.log("docs: Pagefind index written to out/pagefind, .nojekyll created");
