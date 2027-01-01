/**
 * Site-wide security response headers for the static docs export.
 *
 * Single source of truth shared by the local static server (serve.mjs, used by
 * Playwright/e2e and the SEO audit) and the production nginx vhost through the
 * tracked `apps/docs/nginx/headers.conf` snippet. Serve and production stay in
 * lockstep so a header that breaks a feature (for example X-Frame-Options on
 * the same-origin template preview iframe) fails locally before deploy.
 *
 * X-Frame-Options is SAMEORIGIN (with CSP frame-ancestors 'self' for modern
 * browsers) because template pages embed /templates/<slug>/app/ in a
 * same-origin iframe; DENY also blocks same-origin framing and breaks previews.
 */
export const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

/** Same-origin framing gate: the template preview iframe depends on this. */
export function allowsSameOriginFraming(headers = SECURITY_HEADERS) {
  const frameOptions = headers["X-Frame-Options"];
  if (frameOptions && frameOptions.toUpperCase() !== "SAMEORIGIN") return false;
  const csp = headers["Content-Security-Policy"] ?? "";
  const frameAncestors = csp
    .split(";")
    .map((directive) => directive.trim())
    .find((directive) => directive.toLowerCase().startsWith("frame-ancestors"));
  if (!frameAncestors) return true;
  const sources = frameAncestors.split(/\s+/).slice(1);
  return sources.includes("'self'");
}

/** Render the nginx snippet pasted into the server { ... } block. */
export function renderNginxHeadersConf(headers = SECURITY_HEADERS) {
  const lines = [
    "# Generated from apps/docs/scripts/lib/security-headers.mjs;",
    "# check-docs.mjs verifies apps/docs/nginx/headers.conf is current and allows",
    "# same-origin framing for the template preview iframe.",
    "# Paste inside the server { ... } block serving the static export (out/).",
  ];
  for (const [name, value] of Object.entries(headers)) {
    lines.push(`add_header ${name} "${value}" always;`);
  }
  return `${lines.join("\n")}\n`;
}
