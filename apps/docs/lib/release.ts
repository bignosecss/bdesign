import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Read the released package version at build time so the site cannot advertise a
 * stale version after a release. Server-only (uses fs); import it from server components.
 */
export const releaseVersion: string = JSON.parse(
  readFileSync(join(process.cwd(), "../../packages/react/package.json"), "utf8"),
).version;
