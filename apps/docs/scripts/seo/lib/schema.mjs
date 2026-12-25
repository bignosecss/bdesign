import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { clearTimeout as clearTimer, setTimeout as setTimer } from "node:timers";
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

function uniqueSortedShapes(shapes) {
  const byKey = new Map();
  for (const shape of shapes) {
    const key = JSON.stringify(shape);
    if (!byKey.has(key)) byKey.set(key, shape);
  }
  return [...byKey.keys()].sort().map((key) => byKey.get(key));
}

function normalizedTypeMarker(value) {
  if (Array.isArray(value)) {
    const types = [...new Set(value.filter((item) => typeof item === "string"))].sort();
    return types.length === 1 ? types[0] : types;
  }
  return String(value);
}

/**
 * Normalized JSON-LD schema shape: types + field structure, ignoring scalar
 * values. Object keys are sorted; array item shapes are unique and sorted so
 * repeating list items (breadcrumb length) do not split a shape; @type values
 * stay exact because they define the schema node types.
 */
export function jsonLdShape(value) {
  if (Array.isArray(value)) {
    return { type: "array", items: uniqueSortedShapes(value.map(jsonLdShape)) };
  }
  if (value === null) return { type: "null" };
  if (value && typeof value === "object") {
    const fields = {};
    for (const key of Object.keys(value).sort()) {
      if (key === "@type") fields[key] = normalizedTypeMarker(value[key]);
      else if (key === "@context") {
        fields[key] = { type: value[key] === null ? "null" : typeof value[key] };
      } else fields[key] = jsonLdShape(value[key]);
    }
    return { type: "object", fields };
  }
  return { type: typeof value };
}

/** Shape of a page's parsed JSON-LD blocks (one block or several, order-insensitive). */
export function jsonLdBlocksShape(parsedBlocks) {
  const blocks = Array.isArray(parsedBlocks)
    ? parsedBlocks.map((entry) => jsonLdShape(entry?.value))
    : [];
  return { type: "blocks", blocks: uniqueSortedShapes(blocks) };
}

export function jsonLdShapeHash(parsedBlocks) {
  const canonical = JSON.stringify(jsonLdBlocksShape(parsedBlocks));
  return `sha256:${createHash("sha256").update(canonical).digest("hex")}`;
}

function compareShapeMemberPaths(a, b) {
  const aZh = a.path.startsWith("/zh/") ? 1 : 0;
  const bZh = b.path.startsWith("/zh/") ? 1 : 0;
  if (aZh !== bZh) return aZh - bZh;
  const aDepth = a.path.split("/").filter(Boolean).length;
  const bDepth = b.path.split("/").filter(Boolean).length;
  if (aDepth !== bDepth) return aDepth - bDepth;
  return a.path.localeCompare(b.path);
}

/**
 * Group parsed page JSON-LD by normalized schema shape. Each group keeps every
 * member and one deterministic representative (prefer unprefixed English, then
 * shallowest path) for external validation.
 */
export function groupByJsonLdShape(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const shapeHash = jsonLdShapeHash(entry.parsed);
    if (!groups.has(shapeHash)) {
      groups.set(shapeHash, {
        shapeHash,
        shape: jsonLdBlocksShape(entry.parsed),
        members: [],
      });
    }
    groups.get(shapeHash).members.push(entry);
  }
  const result = [];
  for (const group of groups.values()) {
    const members = [...group.members].sort(compareShapeMemberPaths);
    result.push({
      shapeHash: group.shapeHash,
      shape: group.shape,
      representative: members[0],
      members,
    });
  }
  result.sort((a, b) => compareShapeMemberPaths(a.representative, b.representative));
  return result;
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

function retryableValidatorError(error) {
  if (error && typeof error === "object" && error.retryable === false) return false;
  const status = Number(error?.status);
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return status === 403 || status === 408 || status === 429;
  }
  return true;
}

function sshPost(sshHost, body, timeoutMs, endpoint) {
  if (!/^[A-Za-z0-9._@-]+$/.test(sshHost)) {
    return Promise.reject(new Error(`invalid SSH validator host: ${sshHost}`));
  }
  if (!/^https:\/\/[^\s'"]+$/.test(endpoint)) {
    return Promise.reject(new Error(`invalid validator endpoint: ${endpoint}`));
  }
  const remote = `curl -sS --compressed --max-time ${Math.ceil(timeoutMs / 1000)} -X POST -H 'content-type: application/x-www-form-urlencoded' -H 'accept: application/json' --data-binary @- -w '\\n%{http_code}' ${endpoint}`;
  return new Promise((resolve, reject) => {
    const child = spawn(
      "ssh",
      [
        "-o",
        "BatchMode=yes",
        "-o",
        "ConnectTimeout=15",
        "-o",
        "ServerAliveInterval=15",
        sshHost,
        remote,
      ],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimer(timer);
      callback(value);
    };
    const timer = setTimer(() => {
      child.kill("SIGKILL");
      finish(reject, new Error(`ssh ${sshHost} validator timed out after ${timeoutMs}ms`));
    }, timeoutMs + 15000);
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      if (stdout.length > 16 * 1024 * 1024) {
        child.kill("SIGKILL");
        finish(reject, new Error("ssh validator response exceeded 16 MiB"));
      }
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.once("error", (error) => finish(reject, error));
    child.once("close", (code) => {
      if (code !== 0) {
        finish(
          reject,
          new Error(
            `ssh ${sshHost} validator failed (exit ${code}): ${stderr.trim().slice(0, 300)}`,
          ),
        );
        return;
      }
      const split = stdout.lastIndexOf("\n");
      const status = Number.parseInt(stdout.slice(split + 1), 10);
      if (!Number.isInteger(status)) {
        finish(reject, new Error(`ssh ${sshHost} validator returned no HTTP status`));
        return;
      }
      const raw = stdout.slice(0, split);
      finish(resolve, {
        ok: status >= 200 && status < 300,
        status,
        text: async () => raw,
      });
    });
    child.stdin.on("error", () => {});
    child.stdin.end(body, "utf8");
  });
}

/** POST the concatenated JSON-LD graph to validator.schema.org with retries. */
export async function validateWithSchemaOrg({
  validationHtml,
  fetchImpl = null,
  sshHost = null,
  sshPostImpl = sshPost,
  endpoint = SCHEMA_VALIDATOR_ENDPOINT,
  retries = 4,
  timeoutMs = 30000,
  delayMs = 3000,
  backoffFactor = 2,
  maxDelayMs = 30000,
}) {
  const body = new URLSearchParams({ html: validationHtml }).toString();
  const transport = sshHost ? `ssh:${sshHost}` : "direct";
  if (sshHost && !/^[A-Za-z0-9._@-]+$/.test(sshHost)) {
    return {
      ok: false,
      error: `invalid SSH validator host: ${sshHost}`,
      endpoint,
      attempts: 0,
      transport,
    };
  }
  let lastError = null;
  let attempts = 0;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    attempts = attempt + 1;
    try {
      const response = sshHost
        ? await sshPostImpl(sshHost, body, timeoutMs, endpoint)
        : fetchImpl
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
      if (!response.ok) {
        const error = new Error(`validator HTTP ${response.status}`);
        error.status = response.status;
        throw error;
      }
      const parsed = parseSchemaValidatorResponse(rawText);
      const responseCopy = { ...parsed };
      delete responseCopy.html;
      return {
        ok: true,
        httpStatus: response.status,
        attempts,
        transport,
        endpoint,
        response: responseCopy,
        totalNumErrors: parsed.totalNumErrors,
        totalNumWarnings: typeof parsed.totalNumWarnings === "number" ? parsed.totalNumWarnings : 0,
        errors: Array.isArray(parsed.errors) ? parsed.errors : [],
      };
    } catch (error) {
      lastError = error;
      if (attempt >= retries || !retryableValidatorError(error)) break;
      const wait = Math.min(maxDelayMs, delayMs * backoffFactor ** attempt);
      if (wait > 0) await sleep(wait);
    }
  }
  return {
    ok: false,
    error: lastError instanceof Error ? lastError.message : String(lastError),
    endpoint,
    attempts,
    transport,
  };
}
