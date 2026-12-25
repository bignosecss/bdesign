/**
 * Minimal robots.txt parser and matcher for audit checks.
 * Implements the common group selection, longest-match and Allow-wins-on-tie rules,
 * including `*` wildcards and `$` end anchors.
 */

export function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  let lastWasUserAgent = false;

  for (const rawLine of String(text ?? "").split(/\r?\n/)) {
    const commentIndex = rawLine.indexOf("#");
    const line = (commentIndex >= 0 ? rawLine.slice(0, commentIndex) : rawLine).trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (field === "sitemap") {
      if (value) sitemaps.push(value);
      lastWasUserAgent = false;
      continue;
    }

    if (field === "user-agent") {
      if (!current || !lastWasUserAgent) {
        current = { userAgents: [], rules: [] };
        groups.push(current);
      }
      if (value) current.userAgents.push(value.toLowerCase());
      lastWasUserAgent = true;
      continue;
    }

    if (field === "allow" || field === "disallow") {
      if (!current) continue;
      lastWasUserAgent = false;
      if (value === "") continue;
      current.rules.push({ type: field, path: value });
      continue;
    }

    lastWasUserAgent = false;
  }

  return { groups, sitemaps };
}

function patternToRegExp(pattern) {
  let body = pattern;
  const anchored = body.endsWith("$");
  if (anchored) body = body.slice(0, -1);
  const escaped = body.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}${anchored ? "$" : ""}`);
}

export function ruleMatches(rulePath, path) {
  if (!rulePath) return false;
  return patternToRegExp(rulePath).test(path);
}

function evaluateRules(rules, path) {
  let best = null;
  for (const rule of rules) {
    if (!ruleMatches(rule.path, path)) continue;
    if (
      !best ||
      rule.path.length > best.path.length ||
      (rule.path.length === best.path.length && rule.type === "allow")
    ) {
      best = rule;
    }
  }
  return best === null ? true : best.type === "allow";
}

function selectGroups(parsed, token) {
  if (!parsed || parsed.groups.length === 0) return [];
  const wanted = String(token ?? "*").toLowerCase();
  if (wanted === "*") {
    return parsed.groups.filter((group) => group.userAgents.includes("*"));
  }
  const specific = parsed.groups.filter((group) =>
    group.userAgents.some((agent) => agent !== "*" && (wanted === agent || wanted.includes(agent))),
  );
  if (specific.length > 0) return specific;
  return parsed.groups.filter((group) => group.userAgents.includes("*"));
}

/** Whether a path may be fetched by a crawler token (missing robots.txt allows all). */
export function isAllowed(parsed, path, token = "*") {
  if (!parsed) return true;
  const groups = selectGroups(parsed, token);
  if (groups.length === 0) return true;
  const rules = groups.flatMap((group) => group.rules);
  return evaluateRules(rules, path);
}

/**
 * Every group whose effective rules disallow an indexable path.
 * Matches every Disallow rule against the set, independent of `*`.
 */
export function collectDisallowViolations(parsed, paths) {
  if (!parsed) return [];
  const violations = [];
  for (const group of parsed.groups) {
    if (!group.rules.some((rule) => rule.type === "disallow")) continue;
    for (const path of paths) {
      if (!evaluateRules(group.rules, path)) {
        violations.push({ userAgents: [...group.userAgents], path });
      }
    }
  }
  return violations;
}

/** Indexable paths disallowed for a specific token (e.g. a citation bot). */
export function findTokenDisallowedPaths(parsed, token, paths) {
  if (!parsed) return [];
  return paths.filter((path) => !isAllowed(parsed, path, token));
}
