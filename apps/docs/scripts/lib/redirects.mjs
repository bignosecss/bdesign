import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = resolve(HERE, "../..");

/**
 * Component routes renamed after the bilingual launch. Their old unprefixed
 * `/docs/...` pages now belong to English (previously Chinese), so old English
 * paths redirect within English and old Chinese mirrors redirect within /zh/.
 * The legacy `/components/<old>/` aliases keep pointing at Chinese pages.
 */
export const RENAMED_COMPONENTS = {
  "ask-user-question": "questionnaire",
  "chat-approval": "confirmation",
  "chat-artifact-panel": "artifact-panel",
  "chat-citation": "inline-citation",
  "chat-composer": "prompt-input",
  "chat-message": "message",
  "chat-message-list": "message-scroller",
  "chat-message-rail": "message-rail",
  "chat-status": "status-indicator",
  "chat-streaming-text": "streaming-text",
  "chat-tool-call": "tool-call",
  "chat-tool-timeline": "tool-timeline",
};

/**
 * Legacy English aliases served by the old Chinese site:
 * /components|foundations|patterns|resources/... -> /zh/docs/...
 * plus the removed /patterns/ai-chat pages -> /zh/docs/components/chat/,
 * plus single-hop renamed component pages in both locales, plus the removed
 * locale-scoped AI Patterns hub pages -> the Components catalog. English owns
 * unprefixed /docs/... paths, so indexable pages never redirect.
 */
export function buildRedirectManifest(appDir = APP_DIR) {
  const routesSource = JSON.parse(readFileSync(join(appDir, "content/en/routes.json"), "utf8"));
  const logicalRoutes = Object.keys(routesSource.routes);
  const cases = [];
  for (const route of logicalRoutes) {
    for (const section of ["components", "foundations", "patterns", "resources"]) {
      const prefix = `/docs/${section}`;
      if (route !== prefix && !route.startsWith(`${prefix}/`)) continue;
      const legacyBase = `/${section}${route.slice(prefix.length)}`;
      const target = `/zh${route}/`;
      for (const source of [legacyBase, `${legacyBase}/`]) {
        cases.push({ source, target, kind: "legacy-section" });
      }
    }
  }
  for (const [oldSlug, newSlug] of Object.entries(RENAMED_COMPONENTS)) {
    const legacyBase = `/components/${oldSlug}`;
    for (const source of [legacyBase, `${legacyBase}/`]) {
      cases.push({ source, target: `/zh/docs/components/${newSlug}/`, kind: "legacy-section" });
    }
    for (const [prefix, targetPrefix] of [
      ["/docs/components", "/docs/components"],
      ["/zh/docs/components", "/zh/docs/components"],
    ]) {
      const base = `${prefix}/${oldSlug}`;
      const target = `${targetPrefix}/${newSlug}/`;
      for (const source of [base, `${base}/`]) {
        cases.push({ source, target, kind: "renamed-page" });
      }
    }
  }
  for (const base of ["/patterns/ai-chat", "/docs/patterns/ai-chat"]) {
    for (const source of [base, `${base}/`]) {
      cases.push({ source, target: "/zh/docs/components/chat/", kind: "removed-page" });
    }
  }
  // The AI Patterns hub was retired in favor of the single /docs/components
  // catalog: each locale's old hub URL lands on its own catalog, while the
  // unprefixed legacy alias keeps pointing at Chinese docs.
  for (const source of ["/docs/patterns/ai", "/docs/patterns/ai/"]) {
    cases.push({ source, target: "/docs/components/", kind: "removed-page-localized" });
  }
  for (const source of ["/zh/docs/patterns/ai", "/zh/docs/patterns/ai/"]) {
    cases.push({ source, target: "/zh/docs/components/", kind: "removed-page-localized" });
  }
  for (const source of ["/patterns/ai", "/patterns/ai/"]) {
    cases.push({ source, target: "/zh/docs/components/", kind: "legacy-section" });
  }
  cases.sort((a, b) => a.source.localeCompare(b.source, "en"));
  const counts = cases.reduce((acc, item) => {
    acc[item.kind] = (acc[item.kind] ?? 0) + 1;
    return acc;
  }, {});
  return { version: 1, status: 301, generatedFrom: "content/en/routes.json", counts, cases };
}

export function redirectMap(manifest) {
  return new Map(manifest.cases.map((item) => [item.source, item.target]));
}

/** Check every indexable route has a mirror-safe target and no source shadows a page. */
export function validateRedirectManifest(manifest, appDir = APP_DIR) {
  const routesSource = JSON.parse(readFileSync(join(appDir, "content/en/routes.json"), "utf8"));
  const routes = Object.keys(routesSource.routes);
  const indexable = new Set(["/zh/"]);
  for (const route of routes) {
    indexable.add(route === "/" ? "/" : `${route}/`);
    indexable.add(`/zh${route === "/" ? "/" : route}/`);
  }
  const errors = [];
  const seen = new Set();
  for (const item of manifest.cases) {
    if (!item.source.startsWith("/")) errors.push(`source must start with /: ${item.source}`);
    if (!item.target.endsWith("/")) errors.push(`target must end with /: ${item.target}`);
    if (seen.has(item.source)) errors.push(`duplicate redirect source: ${item.source}`);
    seen.add(item.source);
    if (indexable.has(item.source))
      errors.push(`redirect source shadows an indexable URL: ${item.source}`);
    if (item.kind === "renamed-page" || item.kind === "removed-page-localized") {
      const sourceIsZh = item.source === "/zh" || item.source.startsWith("/zh/");
      const targetIsZh = item.target.startsWith("/zh/");
      if (sourceIsZh !== targetIsZh) {
        errors.push(`${item.kind} redirect must keep its locale: ${item.source} -> ${item.target}`);
      }
    } else if (!item.target.startsWith("/zh/")) {
      errors.push(`redirect target must be Chinese: ${item.target}`);
    }
    if (!indexable.has(item.target))
      errors.push(`redirect target is not an indexable route: ${item.target}`);
    if (manifest.cases.some((other) => other.source === item.target)) {
      errors.push(`redirect chain: ${item.source} -> ${item.target}`);
    }
  }
  return errors;
}

/** Verify every expected redirect case from U1's read-only fixture is covered. */
export function validateRedirectFixtureCoverage(manifest, appDir = APP_DIR) {
  const fixture = JSON.parse(readFileSync(join(appDir, "seo/redirects.json"), "utf8"));
  const map = redirectMap(manifest);
  const problems = [];
  for (const item of fixture.cases) {
    const target = map.get(item.source);
    if (!target) problems.push(`missing redirect for ${item.source}`);
    else if (target !== item.target) problems.push(`${item.source}: ${target} != ${item.target}`);
  }
  return problems;
}

export function renderRedirectsJson(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/**
 * nginx snippet: gzip for compressible text assets (matching serve.mjs) and
 * exact-match locations that return 301 before the filesystem.
 */
export function renderNginxConf(manifest) {
  const lines = [
    "# Generated by apps/docs/scripts/postbuild.mjs from content/en/routes.json;",
    "# check-docs.mjs verifies apps/docs/nginx/redirects.conf is current.",
    "# Paste inside the server { ... } block serving the static export (out/).",
    "# Unprefixed /docs/... paths are English pages and must not redirect.",
    "# Static export serving notes:",
    "#   try_files $uri $uri/ =404;",
    "#   error_page 404 /404.html;",
    "#   types { text/markdown md; }",
    "#   charset utf-8;",
    "# Compress text assets like apps/docs/scripts/serve.mjs (gzip + Vary).",
    "gzip on;",
    "gzip_vary on;",
    "gzip_comp_level 6;",
    "gzip_min_length 512;",
    "gzip_proxied any;",
    "gzip_types text/plain text/css text/javascript application/javascript application/json application/xml image/svg+xml text/markdown;",
  ];
  for (const item of manifest.cases) {
    lines.push(`location = ${item.source} { return 301 ${item.target}; }`);
  }
  return `${lines.join("\n")}\n`;
}
