import { readFileSync } from "node:fs";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CHALLENGE_PATTERN =
  /cf-browser-verification|cf-chl|challenge-platform|__cf_chl|just a moment\.\.\.|attention required!\s*\|\s*cloudflare|enable javascript and cookies to continue|checking your browser before accessing|access denied|pardon our interruption|request unsuccessful\.\s*incapsula|captcha|g-recaptcha|h-captcha|hcaptcha/i;

function validDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}

function validateEntry(entry, listName, index, errors) {
  if (!entry || typeof entry !== "object") {
    errors.push(`${listName}[${index}] must be an object`);
    return null;
  }
  for (const field of ["name", "token", "userAgent", "source"]) {
    if (typeof entry[field] !== "string" || entry[field].trim() === "") {
      errors.push(`${listName}[${index}].${field} must be a non-empty string`);
    }
  }
  if (typeof entry.token === "string" && /\s/.test(entry.token)) {
    errors.push(`${listName}[${index}].token must not contain whitespace`);
  }
  if (typeof entry.source === "string" && !/^https?:\/\//.test(entry.source)) {
    errors.push(`${listName}[${index}].source must be an http(s) URL`);
  }
  return entry;
}

export function validateBotManifest(data) {
  const errors = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, errors: ["bot manifest must be a JSON object"] };
  }
  if (!validDate(data.reviewedAt)) errors.push("reviewedAt must be a valid YYYY-MM-DD date");
  if (!validDate(data.nextReviewAt)) errors.push("nextReviewAt must be a valid YYYY-MM-DD date");
  if (!Number.isInteger(data.reviewIntervalDays) || data.reviewIntervalDays <= 0) {
    errors.push("reviewIntervalDays must be a positive integer");
  }
  if (validDate(data.reviewedAt) && validDate(data.nextReviewAt)) {
    if (Date.parse(data.nextReviewAt) <= Date.parse(data.reviewedAt)) {
      errors.push("nextReviewAt must be after reviewedAt");
    }
  }
  const seenTokens = new Map();
  const seenNames = new Set();
  for (const listName of ["citation", "training"]) {
    const list = data[listName];
    if (!Array.isArray(list) || list.length === 0) {
      errors.push(`${listName} must be a non-empty array`);
      continue;
    }
    list.forEach((entry, index) => {
      const checked = validateEntry(entry, listName, index, errors);
      if (!checked) return;
      if (typeof checked.token === "string" && checked.token.trim() !== "") {
        const key = checked.token.toLowerCase();
        if (seenTokens.has(key)) {
          errors.push(
            `duplicate bot token "${checked.token}" in ${listName}[${index}] and ${seenTokens.get(key)}`,
          );
        } else {
          seenTokens.set(key, `${listName}[${index}]`);
        }
      }
      if (typeof checked.name === "string" && checked.name.trim() !== "") {
        if (seenNames.has(checked.name)) {
          errors.push(`duplicate bot name "${checked.name}" in ${listName}[${index}]`);
        }
        seenNames.add(checked.name);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

/** Quarterly review freshness against the run date. */
export function botManifestStatus(data, now = new Date()) {
  const reasons = [];
  const today = now.toISOString().slice(0, 10);
  const reviewedAt = data?.reviewedAt;
  const nextReviewAt = data?.nextReviewAt;
  let daysSinceReview = null;
  if (!validDate(reviewedAt)) {
    reasons.push("reviewedAt is missing or invalid");
  } else {
    const reviewedMs = Date.parse(`${reviewedAt}T00:00:00Z`);
    const nowMs = Date.parse(`${today}T00:00:00Z`);
    daysSinceReview = Math.floor((nowMs - reviewedMs) / 86400000);
    if (daysSinceReview < 0) reasons.push(`reviewedAt ${reviewedAt} is in the future`);
    if (Number.isInteger(data.reviewIntervalDays) && daysSinceReview > data.reviewIntervalDays) {
      reasons.push(
        `review is ${daysSinceReview} days old (interval ${data.reviewIntervalDays} days)`,
      );
    }
  }
  if (!validDate(nextReviewAt)) {
    reasons.push("nextReviewAt is missing or invalid");
  } else if (today > nextReviewAt) {
    reasons.push(`nextReviewAt ${nextReviewAt} has passed (today ${today})`);
  }
  return {
    current: reasons.length === 0,
    reviewedAt,
    nextReviewAt,
    daysSinceReview,
    today,
    reasons,
  };
}

/** Detect bot challenge / interstitial responses. */
export function detectChallenge({ status, headers = {}, html = "" }) {
  const reasons = [];
  if (Number.isInteger(status) && [403, 429, 503].includes(status)) {
    reasons.push(`http-${status}`);
  }
  const mitigated = headers["cf-mitigated"];
  if (typeof mitigated === "string" && /challenge/i.test(mitigated)) {
    reasons.push("cf-mitigated");
  }
  const server = String(headers.server ?? "").toLowerCase();
  const setCookie = headers["set-cookie"];
  if (
    server.includes("cloudflare") &&
    typeof setCookie === "string" &&
    /__cf_bm|cf_clearance/i.test(setCookie) &&
    /challenge/i.test(String(html ?? ""))
  ) {
    reasons.push("cloudflare-challenge");
  }
  if (CHALLENGE_PATTERN.test(String(html ?? ""))) {
    reasons.push("challenge-body");
  }
  return { challenge: reasons.length > 0, reasons };
}

export function loadBotManifest(filePath) {
  const data = JSON.parse(readFileSync(filePath, "utf8"));
  const validation = validateBotManifest(data);
  if (!validation.valid) {
    throw new Error(`Invalid bot manifest ${filePath}: ${validation.errors.join("; ")}`);
  }
  return data;
}
