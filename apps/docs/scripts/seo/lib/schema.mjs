import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { URLSearchParams } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const DEFAULT_VISIBLE_VALUE_FIELDS = ["name", "headline", "description", "alternateName"];
export const SCHEMA_VALIDATOR_ENDPOINT = "https://validator.schema.org/validate";

function nodeTypes(node) {
  const value = node?.["@type"];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.filter((item) => typeof item === "string");
  return [];
}

function collectObjects(value, objects, nodes) {
  if (Array.isArray(value)) {
    for (const item of value) collectObjects(item, objects, nodes);
    return;
  }
  if (!value || typeof value !== "object") return;
  objects.push(value);
  if (nodeTypes(value).length > 0) nodes.push(value);
  for (const [key, child] of Object.entries(value)) {
    if (key === "@context" || key === "@type") continue;
    if (child && typeof child === "object") collectObjects(child, objects, nodes);
  }
}

/**
 * Parse every JSON-LD script block. Invalid JSON is a parse error; valid blocks
 * are flattened into typed nodes and plain objects for field/visibility checks.
 */
export function parseJsonLdBlocks(blocks) {
  const parsed = [];
  const parseErrors = [];
  const nodes = [];
  const objects = [];
  const rawBlocks = Array.isArray(blocks) ? blocks : [];
  rawBlocks.forEach((raw, index) => {
    try {
      const value = JSON.parse(String(raw).trim());
      parsed.push({ index, value });
      collectObjects(value, objects, nodes);
    } catch (error) {
      parseErrors.push({
        index,
        error: error instanceof Error ? error.message : String(error),
        excerpt: String(raw).trim().slice(0, 200),
      });
    }
  });
  const types = [];
  for (const node of nodes) {
    for (const type of nodeTypes(node)) {
      if (!types.includes(type)) types.push(type);
    }
  }
  return { parsed, parseErrors, nodes, objects, types };
}

/** Pick required type groups for a path: docs routes also require BreadcrumbList. */
export function requiredTypeGroupsForPath(requiredTypeGroups, path) {
  if (Array.isArray(requiredTypeGroups)) return requiredTypeGroups;
  if (!requiredTypeGroups || typeof requiredTypeGroups !== "object") return [];
  const isDocs =
    path === "/docs/" ||
    path.startsWith("/docs/") ||
    path === "/zh/docs/" ||
    path.startsWith("/zh/docs/");
  const groups = isDocs
    ? (requiredTypeGroups.docs ?? requiredTypeGroups.default)
    : requiredTypeGroups.default;
  return Array.isArray(groups) ? groups : [];
}

export function findMissingRequiredTypes(types, requiredTypeGroups) {
  if (!Array.isArray(requiredTypeGroups)) return [];
  const present = new Set(types);
  return requiredTypeGroups.filter(
    (group) => Array.isArray(group) && group.length > 0 && !group.some((type) => present.has(type)),
  );
}

function isEmptyValue(value) {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}

export function findMissingRequiredFields(nodes, requiredFields) {
  if (!requiredFields || typeof requiredFields !== "object") return [];
  const missing = [];
  for (const node of nodes) {
    for (const type of nodeTypes(node)) {
      const fields = requiredFields[type];
      if (!Array.isArray(fields)) continue;
      const absent = fields.filter((field) => isEmptyValue(node[field]));
      if (absent.length > 0) missing.push({ type, missing: absent });
    }
  }
  return missing;
}

export function normalizeForComparison(value) {
  return String(value ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** JSON-LD content values that must also appear in visible page text. */
export function findVisibilityFailures(
  objects,
  visibleText,
  valueFields = DEFAULT_VISIBLE_VALUE_FIELDS,
) {
  const fields = new Set(valueFields);
  const haystack = normalizeForComparison(visibleText);
  const seen = new Set();
  const failures = [];
  for (const object of objects) {
    for (const [field, rawValue] of Object.entries(object)) {
      if (!fields.has(field) || typeof rawValue !== "string") continue;
      const trimmed = rawValue.trim();
      if (trimmed === "" || /^https?:\/\//i.test(trimmed)) continue;
      const needle = normalizeForComparison(trimmed);
      if (needle === "") continue;
      const key = `${field}\u0000${needle}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!haystack.includes(needle)) failures.push({ field, value: trimmed });
    }
  }
  return failures;
}

/** Field names outside the consumer allowlist (skill G5: no field without a consumer). */
export function findUnconsumedFields(objects, allowedFields) {
  if (!Array.isArray(allowedFields) || allowedFields.length === 0) return [];
  const allowed = new Set(allowedFields);
  const extras = new Set();
  for (const object of objects) {
    for (const key of Object.keys(object)) {
      if (key.startsWith("@")) continue;
      if (!allowed.has(key)) extras.add(key);
    }
  }
  return [...extras].sort();
}

export function fieldInventory(objects) {
  const fields = new Set();
  for (const object of objects) {
    for (const key of Object.keys(object)) fields.add(key);
  }
  return [...fields].sort();
}

/** Build a minimal HTML document containing the parsed JSON-LD graph for validation. */
export function buildJsonLdValidationHtml(parsedBlocks) {
  const scripts = parsedBlocks
    .map((entry) => {
      const json = JSON.stringify(entry.value).replace(/</g, "\\u003c");
      return `<script type="application/ld+json">${json}</script>`;
    })
    .join("");
  return `<!doctype html><html><head>${scripts}</head><body></body></html>`;
}

/** Parse a Schema Markup Validator response (strips the `)]}'` anti-XSSI prefix). */
export function parseSchemaValidatorResponse(rawText) {
  const stripped = String(rawText ?? "").replace(/^\s*\)\]\}'?\s*/, "");
  const parsed = JSON.parse(stripped);
  if (typeof parsed.totalNumErrors !== "number") {
    throw new Error("validator response has no numeric totalNumErrors");
  }
  return parsed;
}

async function curlPost(endpoint, body, timeoutMs) {
  const dir = await mkdtemp(join(tmpdir(), "bdesign-schema-"));
  const bodyFile = join(dir, "body.txt");
  await writeFile(bodyFile, body, "utf8");
  try {
    const result = await execFileAsync(
      "curl",
      [
        "-sS",
        "--compressed",
        "--max-time",
        String(Math.ceil(timeoutMs / 1000)),
        "-X",
        "POST",
        "-H",
        "content-type: application/x-www-form-urlencoded",
        "-H",
        "accept: application/json",
        "--data-binary",
        `@${bodyFile}`,
        "-w",
        "\n%{http_code}",
        endpoint,
      ],
      { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: timeoutMs + 5000 },
    );
    const output = result.stdout ?? "";
    const split = output.lastIndexOf("\n");
    const status = Number.parseInt(output.slice(split + 1), 10);
    const raw = output.slice(0, split);
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => raw,
    };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** POST the concatenated JSON-LD graph to validator.schema.org with retries. */
export async function validateWithSchemaOrg({
  validationHtml,
  fetchImpl = null,
  endpoint = SCHEMA_VALIDATOR_ENDPOINT,
  retries = 2,
  timeoutMs = 30000,
  delayMs = 500,
}) {
  const body = new URLSearchParams({ html: validationHtml }).toString();
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = fetchImpl
        ? await fetchImpl(endpoint, {
            method: "POST",
            headers: {
              "content-type": "application/x-www-form-urlencoded",
              accept: "application/json",
            },
            body,
            signal: AbortSignal.timeout(timeoutMs),
          })
        : await curlPost(endpoint, body, timeoutMs);
      const rawText = await response.text();
      if (!response.ok) throw new Error(`validator HTTP ${response.status}`);
      const parsed = parseSchemaValidatorResponse(rawText);
      const responseCopy = { ...parsed };
      delete responseCopy.html;
      return {
        ok: true,
        httpStatus: response.status,
        response: responseCopy,
        totalNumErrors: parsed.totalNumErrors,
        totalNumWarnings: typeof parsed.totalNumWarnings === "number" ? parsed.totalNumWarnings : 0,
        errors: Array.isArray(parsed.errors) ? parsed.errors : [],
      };
    } catch (error) {
      lastError = error;
      if (attempt < retries) await sleep(delayMs * (attempt + 1));
    }
  }
  return {
    ok: false,
    error: lastError instanceof Error ? lastError.message : String(lastError),
    endpoint,
  };
}
