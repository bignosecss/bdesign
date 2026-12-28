/**
 * Search query layer for the docs site.
 *
 * Pagefind provides static recall; this module adds the parts the default UI
 * lacks: bilingual aliases, typo correction, multi-query fallback, transparent
 * re-ranking and clean snippets. It is pure TypeScript (no DOM, no Next) so it
 * runs both in the browser and in `node --test`.
 */
import { ALIAS_RULES } from "./search-aliases.ts";

export const SEARCH_CATEGORIES = [
  "Components",
  "Foundations",
  "Patterns",
  "Resources",
  "Guides",
] as const;

export type SearchCategory = (typeof SEARCH_CATEGORIES)[number];

export const SEARCH_KINDS = [
  "component",
  "foundation",
  "pattern",
  "ai-pattern",
  "resource",
  "guide",
  "index",
] as const;

export type SearchKind = (typeof SEARCH_KINDS)[number];

export type SearchPage = {
  url: string;
  title: string;
  category: SearchCategory;
  kind: SearchKind;
  slug: string;
  description: string;
};

/** Runtime guard for page catalogs, localStorage recents and fetched JSON. */
export function isSearchPage(value: unknown): value is SearchPage {
  if (!value || typeof value !== "object") return false;
  const page = value as Record<string, unknown>;
  return (
    typeof page.url === "string" &&
    typeof page.title === "string" &&
    typeof page.category === "string" &&
    typeof page.kind === "string" &&
    typeof page.slug === "string" &&
    typeof page.description === "string" &&
    (SEARCH_CATEGORIES as readonly string[]).includes(page.category) &&
    (SEARCH_KINDS as readonly string[]).includes(page.kind)
  );
}

export type PagefindSubResult = {
  title?: string;
  url?: string;
  excerpt?: string;
  plain_excerpt?: string;
  locations?: number[];
  weighted_locations?: Array<{ balanced_score?: number }>;
};

export type PagefindResultData = {
  url: string;
  content?: string;
  meta?: Record<string, string>;
  sub_results?: PagefindSubResult[];
};

export type PagefindSearchResult = {
  id: string;
  score?: number;
  data(): Promise<PagefindResultData>;
};

export type PagefindModule = {
  options(options: { basePath?: string }): Promise<unknown> | unknown;
  init(): Promise<unknown> | unknown;
  preload?(term: string): Promise<unknown> | unknown;
  search(term: string): Promise<{ results: PagefindSearchResult[] }>;
};

export type SearchSection = {
  url: string;
  title: string;
  snippet: string;
};

export type SearchResult = {
  url: string;
  title: string;
  category: SearchCategory;
  kind: SearchKind;
  score: number;
  snippet: string;
  sections: SearchSection[];
};

export type SearchGroup = {
  category: SearchCategory;
  results: SearchResult[];
};

export type SearchResponse = {
  query: string;
  expanded: string;
  simplified: string;
  fuzzy: string | null;
  terms: string[];
  results: SearchResult[];
  groups: SearchGroup[];
  tookMs: number;
};

export type SearchEngine = {
  search(query: string, options?: { limit?: number }): Promise<SearchResponse>;
  readonly vocabSize: number;
};

const CJK_RE = /[\p{Script=Han}]/u;
const HAS_CJK = (value: string) => CJK_RE.test(value);

const FILLER = new Set([
  "a",
  "an",
  "the",
  "of",
  "for",
  "in",
  "to",
  "and",
  "with",
  "on",
  "at",
  "by",
  "from",
  "page",
  "pages",
  "docs",
  "doc",
  "documentation",
  "component",
  "components",
  "pattern",
  "patterns",
  "example",
  "examples",
  "how",
  "do",
  "i",
  "use",
  "using",
]);

const normalize = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200b\u200c\u200d]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const normalizeText = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200b\u200c\u200d]/g, "")
    .replace(/\s+/g, " ");

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Decode the HTML entities Pagefind leaves in plain excerpts and content. */
function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

const cleanDisplay = (value: unknown): string =>
  decodeEntities(
    String(value ?? "")
      .normalize("NFKC")
      .replace(/[\u200b\u200c\u200d]/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();

/** Slice without splitting a surrogate pair at either edge. */
function safeSlice(text: string, start: number, end: number): string {
  let from = Math.max(0, Math.min(start, text.length));
  let to = Math.max(from, Math.min(end, text.length));
  if (from > 0 && from < text.length) {
    const code = text.charCodeAt(from);
    if (code >= 0xdc00 && code <= 0xdfff) from -= 1;
  }
  if (to > from && to < text.length) {
    const code = text.charCodeAt(to);
    if (code >= 0xdc00 && code <= 0xdfff) to += 1;
  }
  return text.slice(from, to);
}

const compact = (value: string): string => normalize(value).replace(/[^\p{L}\p{N}]/gu, "");
const stripZhSuffix = (value: string): string =>
  normalize(value)
    .replace(/\s*组件\s*$/, "")
    .trim();
const stem = (token: string): string => {
  if (!HAS_CJK(token) && token.length > 3 && token.endsWith("s") && !/(ss|us|is|as)$/.test(token)) {
    return token.slice(0, -1);
  }
  return token;
};

/**
 * How much of a term appears in normalized text (0–1). Latin terms and exact
 * CJK phrases score 1; longer CJK terms also match when at least 60% of their
 * adjacent bigrams appear, so "对话布局" finds "对话的布局" without requiring
 * whitespace segmentation, while a 3-character term needs both bigrams.
 */
function textCoverage(text: string, term: string): number {
  if (!text || !term) return 0;
  if (text.includes(term) || text.includes(stem(term))) return 1;
  const chars = [...term];
  if (HAS_CJK(term) && chars.length >= 3) {
    const bigrams: string[] = [];
    for (let index = 0; index < chars.length - 1; index += 1) {
      bigrams.push(`${chars[index]}${chars[index + 1]}`);
    }
    const hits = bigrams.filter((bigram) => text.includes(bigram)).length;
    const ratio = hits / bigrams.length;
    return ratio >= 0.6 ? ratio : 0;
  }
  return 0;
}

export function tokenize(value: string): string[] {
  const out: string[] = [];
  const re = /[\p{Script=Han}]+|[A-Za-z0-9_@./#-]+/gu;
  for (const match of normalize(value).matchAll(re)) {
    const token = match[0].replace(/^[-_./#]+|[-_./#]+$/g, "");
    if (token) out.push(token);
  }
  return out;
}

export function expandAliases(input: string): string {
  let value = normalize(input);
  for (const [from, to] of ALIAS_RULES) {
    if (HAS_CJK(from)) {
      value = value.split(from).join(` ${to} `);
    } else {
      const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      value = value.replace(new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "g"), `$1 ${to} `);
    }
  }
  // Collapse duplicate tokens created by replacements (e.g. "toast notification").
  const seen = new Set<string>();
  return value
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => {
      const key = token.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(" ");
}

export function simplifyQuery(expanded: string): string {
  const parts = expanded.split(/\s+/).filter(Boolean);
  const kept = parts.filter((token) => !FILLER.has(token.toLowerCase()));
  return (kept.length > 0 ? kept : parts).join(" ");
}

function levenshtein(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let rowMin = Number.POSITIVE_INFINITY;
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(
        (prev[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      );
      current.push(value);
      if (value < rowMin) rowMin = value;
    }
    if (rowMin > max) return max + 1;
    prev = current;
  }
  return prev[b.length] ?? max + 1;
}

function buildVocabulary(pages: SearchPage[]): string[] {
  const vocab = new Map<string, string>();
  const add = (word: string) => {
    const token = normalize(word);
    if (!token) return;
    if (HAS_CJK(token)) {
      if (token.length >= 2) vocab.set(token, token);
    } else if (token.length >= 4 && !/\d/.test(token)) {
      vocab.set(token, token);
    }
  };
  for (const page of pages) {
    const title = stripZhSuffix(page.title || "");
    add(title);
    add(page.slug.replace(/-/g, " "));
    for (const token of tokenize(title)) add(token);
    for (const token of tokenize(page.slug.replace(/-/g, " "))) add(token);
  }
  for (const [from, to] of ALIAS_RULES) {
    if (HAS_CJK(from)) add(from);
    for (const token of tokenize(to)) add(token);
  }
  return [...vocab.keys()];
}

function asCategory(value: unknown): SearchCategory {
  return (SEARCH_CATEGORIES as readonly string[]).includes(String(value))
    ? (value as SearchCategory)
    : "Guides";
}

function isKind(value: unknown): value is SearchKind {
  return [
    "component",
    "foundation",
    "pattern",
    "ai-pattern",
    "resource",
    "guide",
    "index",
  ].includes(String(value));
}

type ScoredSection = PagefindSubResult & { url: string };

type ScoreContext = {
  simplified: string;
  terms: string[];
  termGroups: string[][];
  exactQueries: string[];
  semver: string | null;
};

type ScoreParts = {
  score: number;
  exactRaw: boolean;
  exactCompact: boolean;
  titleCov: number;
  slugCov: number;
  slugExact: boolean;
  headingExact: boolean;
  contentCov: number;
  matchedSections: ScoredSection[];
};

type Candidate = {
  bestPf: number;
  result: PagefindSearchResult;
  variants: string[];
  data?: PagefindResultData;
  parts?: ScoreParts;
};

type TermHit = {
  titleCoverage: number;
  slugHit: boolean;
  inSlugExact: boolean;
  contentCoverage: number;
  headingIndexes: number[];
};

/**
 * Build a search engine bound to one initialized Pagefind instance and the
 * current locale's page catalog.
 */
export function createSearchEngine({
  pf,
  pages,
}: {
  pf: PagefindModule;
  pages: SearchPage[];
}): SearchEngine {
  const vocab = buildVocabulary(pages);
  const vocabCjk = vocab.filter((word) => HAS_CJK(word));
  const vocabLatin = vocab.filter((word) => !HAS_CJK(word));

  function correctToken(token: string): string | null {
    if (/\d/.test(token)) return null;
    const isCjk = HAS_CJK(token);
    // CJK typos need three characters and the same first character so valid short
    // words (表格 vs 表单, 浅色模式 vs 深色模式) are never rewritten.
    const minLength = isCjk ? 3 : 4;
    if (token.length < minLength) return null;
    const list = isCjk ? vocabCjk : vocabLatin;
    if (list.includes(token)) return token;
    let best: string | null = null;
    let bestDistance = 2;
    for (const word of list) {
      if (Math.abs(word.length - token.length) > 1) continue;
      const distance = levenshtein(token, word, 1);
      if (distance < bestDistance || (distance === bestDistance && best && word < best)) {
        bestDistance = distance;
        best = word;
      }
    }
    if (best && bestDistance === 1) {
      if (token[0] !== best[0]) return null;
      // CJK swaps inside a word are likelier to hit a different real word; also
      // require the ending character there. Latin typos may add/drop a final letter.
      if (isCjk && token.at(-1) !== best.at(-1)) return null;
      return best;
    }
    return null;
  }

  function fuzzyCorrect(raw: string): string | null {
    const tokens = tokenize(raw);
    if (tokens.length === 0 || tokens.length > 4) return null;
    let changed = false;
    const corrected = tokens.map((token) => {
      const candidate = correctToken(token);
      if (candidate && candidate !== token) {
        changed = true;
        return candidate;
      }
      return token;
    });
    return changed ? corrected.join(" ") : null;
  }

  function termList(...sources: string[]): string[] {
    const set = new Set<string>();
    for (const source of sources) {
      for (const token of tokenize(source || "")) {
        if (FILLER.has(token)) continue;
        if (token.length < 2) continue;
        set.add(token);
      }
    }
    return [...set];
  }

  function makeTermGroups(
    simplified: string,
    expanded: string,
    original: string,
    corrected: string | null,
  ): { groups: string[][]; flat: string[] } {
    const originalTerms = termList(original);
    const canonicalTerms = termList(
      simplified,
      expanded,
      corrected ?? "",
      corrected ? expandAliases(corrected) : "",
    );
    const groups = [originalTerms, canonicalTerms].filter((group) => group.length > 0);
    if (groups.length === 0) {
      // Queries made only of filler words ("how to use") or one Han character
      // ("圆") still need a term group; otherwise every candidate is filtered out
      // as a nonsense match and the panel reports "No results".
      const fallback = [
        ...new Set([
          ...tokenize(original),
          ...tokenize(expanded),
          ...(corrected ? tokenize(corrected) : []),
        ]),
      ];
      if (fallback.length > 0) groups.push(fallback);
    }
    const cjkOriginal = originalTerms.filter((token) => HAS_CJK(token));
    if (cjkOriginal.length > 0 && canonicalTerms.length > 0) {
      groups.push([...cjkOriginal, ...canonicalTerms]);
    }
    const flat = [...new Set(groups.flat())];
    const unique: string[][] = [];
    const seen = new Set<string>();
    for (const group of groups) {
      const key = [...group].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(group);
    }
    return { groups: unique, flat };
  }

  function scoreCandidate(data: PagefindResultData, ctx: ScoreContext, bestPf: number): ScoreParts {
    const rawTitle = data.meta?.title || data.sub_results?.[0]?.title || "";
    const titleBase = stripZhSuffix(rawTitle);
    const titleNorm = normalize(titleBase);
    const titleComp = compact(titleBase);
    const url = data.url || "";
    const slug =
      url
        .replace(/^\/zh(?=\/)/, "")
        .split("/")
        .filter(Boolean)
        .pop() || "";
    const slugNorm = normalize(slug);
    const slugComp = compact(slug);
    const slugTokens = slugNorm.split("-").map(stem);
    const content = normalizeText(data.content || "");
    const sections = (data.sub_results || []).filter(
      (section): section is ScoredSection =>
        typeof section.url === "string" && section.url.includes("#"),
    );
    const headingTitles = sections.map((section) => normalize(stripZhSuffix(section.title || "")));

    let exactRaw = false;
    let exactCompact = false;
    for (const query of ctx.exactQueries) {
      if (!query) continue;
      if (normalize(query) === titleNorm) exactRaw = true;
      const queryCompact = compact(query);
      if (queryCompact.length >= 3 && queryCompact === titleComp) exactCompact = true;
    }

    let titleCov = 0;
    let slugCov = 0;
    let slugExact = false;
    let contentCov = 0;
    let headingHitsMax = 0;
    let headingExact = false;
    const termHitCache = new Map<string, TermHit>();
    const evalTerm = (term: string): TermHit => {
      const cached = termHitCache.get(term);
      if (cached) return cached;
      const termCompact = compact(term);
      const titleCoverage = Math.max(
        textCoverage(titleNorm, term),
        termCompact.length >= 3 && titleComp.includes(termCompact) ? 1 : 0,
      );
      const slugHit =
        slugTokens.includes(stem(term)) ||
        (termCompact.length >= 3 && slugComp.includes(termCompact));
      const inSlugExact = slugTokens.includes(stem(term)) || slugComp === termCompact;
      const contentCoverage = textCoverage(content, term);
      const headingIndexes: number[] = [];
      for (let index = 0; index < sections.length; index += 1) {
        const heading = headingTitles[index] ?? "";
        if (
          textCoverage(heading, term) > 0 ||
          (termCompact.length >= 3 && compact(heading).includes(termCompact))
        ) {
          headingIndexes.push(index);
        }
      }
      const hit = { titleCoverage, slugHit, inSlugExact, contentCoverage, headingIndexes };
      termHitCache.set(term, hit);
      return hit;
    };

    for (const group of ctx.termGroups) {
      let titleHits = 0;
      let slugHits = 0;
      let contentHits = 0;
      let headingHits = 0;
      for (const term of group) {
        const hit = evalTerm(term);
        titleHits += hit.titleCoverage;
        if (hit.slugHit) {
          slugHits += 1;
          if (hit.inSlugExact) slugExact = true;
        }
        contentHits += hit.contentCoverage;
        if (hit.headingIndexes.length > 0) headingHits += 1;
      }
      const denominator = Math.max(1, group.length);
      titleCov = Math.max(titleCov, titleHits / denominator);
      slugCov = Math.max(slugCov, slugHits / denominator);
      contentCov = Math.max(contentCov, contentHits / denominator);
      headingHitsMax = Math.max(headingHitsMax, headingHits);
    }

    // Pick up to two in-page sections for the anchor sub-results. Pagefind's own
    // sub_results carry matched locations/excerpts for the section body; use those
    // first, then fall back to heading matches.
    const sectionMatches = sections
      .map((section) => {
        const heading = normalizeText(stripZhSuffix(section.title || ""));
        const excerpt = normalizeText(
          String(section.plain_excerpt || section.excerpt || "").replace(/<[^>]+>/g, ""),
        );
        const titleHits = ctx.terms.reduce((sum, term) => sum + textCoverage(heading, term), 0);
        const excerptHits = ctx.terms.reduce((sum, term) => sum + textCoverage(excerpt, term), 0);
        const pfScore = (section.weighted_locations ?? []).reduce(
          (sum, location) => sum + (location.balanced_score ?? 0),
          0,
        );
        return { section, titleHits, excerptHits, pfScore };
      })
      .filter((entry) => entry.titleHits > 0 || entry.excerptHits > 0 || entry.pfScore > 0)
      .sort((a, b) => {
        const scoreA = a.titleHits * 3 + a.excerptHits * 1.5 + Math.min(a.pfScore, 10) * 0.2;
        const scoreB = b.titleHits * 3 + b.excerptHits * 1.5 + Math.min(b.pfScore, 10) * 0.2;
        return scoreB - scoreA;
      });
    const matchedSections = sectionMatches.slice(0, 2).map((entry) => entry.section);
    for (const query of ctx.exactQueries) {
      if (
        query &&
        headingTitles.some(
          (heading) =>
            heading === normalize(query) ||
            (compact(query).length >= 3 && compact(heading) === compact(query)),
        )
      ) {
        headingExact = true;
      }
    }

    let score = 0.45 * Math.log1p(bestPf || 0);
    if (exactRaw) score += 16;
    else if (exactCompact) score += 14;
    else {
      const full = compact(ctx.simplified);
      if (
        full.length >= 4 &&
        (titleComp.includes(full) || (full.includes(titleComp) && titleComp.length >= 4))
      ) {
        score += 8;
      }
    }
    score += titleCov * 10;
    if (slugExact) score += 8;
    else score += slugCov * 3;
    score += headingExact ? 7 : Math.min(headingHitsMax, 2) * 2.5;
    score += contentCov * 3;

    const kind = data.meta?.kind ?? "";
    if (kind === "index" && !exactRaw && !exactCompact) score -= 3.5;
    const releaseIntent =
      Boolean(ctx.semver) ||
      ctx.terms.some((term) => /changelog|release|version|更新日志|版本/.test(term));
    if (slug === "changelog" && !releaseIntent && !exactRaw && !exactCompact) score -= 5;
    if (ctx.semver && slug === "changelog" && content.includes(ctx.semver.toLowerCase())) {
      score += 14;
    }

    return {
      score,
      exactRaw,
      exactCompact,
      titleCov,
      slugCov,
      slugExact,
      headingExact,
      contentCov,
      matchedSections,
    };
  }

  function makeSnippet(content: string, terms: string[], fallbackTitle: string): string {
    let text = cleanDisplay(content || "");
    const lower = text.toLowerCase();
    const title = normalize(fallbackTitle || "");
    if (title && lower.startsWith(title)) {
      text = text.slice(title.length).replace(/^[\s.·:—-]+/, "");
    }
    if (!text) return "";
    let matchIndex = -1;
    for (const term of terms) {
      const needle = normalizeText(term);
      if (!needle) continue;
      // Search the original string case-insensitively so lowercasing/NFKC
      // length changes cannot shift the slice offset.
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const found = new RegExp(escaped, "iu").exec(text);
      if (found && (matchIndex < 0 || found.index < matchIndex)) matchIndex = found.index;
    }
    let start = 0;
    let end = Math.min(text.length, 190);
    if (matchIndex > 60) {
      start = Math.max(0, matchIndex - 48);
      if (/[A-Za-z0-9]/.test(text[start] ?? "")) {
        const space = text.indexOf(" ", start);
        if (space >= 0 && space < matchIndex) start = space + 1;
      }
      end = Math.min(text.length, start + 180);
      if (end < text.length) {
        const space = text.lastIndexOf(" ", end);
        if (space > start + 80) end = space;
      }
    } else if (end < text.length) {
      const space = text.lastIndexOf(" ", end);
      if (space > 100) end = space;
    }
    let out = safeSlice(text, start, end).trim();
    if (start > 0) out = `…${out}`;
    if (end < text.length) out = `${out}…`;
    return out;
  }

  function cleanPlainExcerpt(raw: string): string {
    const text = cleanDisplay(String(raw || "").replace(/<[^>]+>/g, ""));
    return safeSlice(text, 0, 150);
  }

  async function search(
    query: string,
    { limit = 10 }: { limit?: number } = {},
  ): Promise<SearchResponse> {
    const started = performance.now();
    const raw = normalize(query);
    if (!raw) {
      return {
        query: raw,
        expanded: raw,
        simplified: raw,
        fuzzy: null,
        terms: [],
        results: [],
        groups: [],
        tookMs: 0,
      };
    }

    const isSemver = /^v?\d+\.\d+(\.\d+)?$/.test(raw);
    const expanded = expandAliases(raw);
    const simplified = simplifyQuery(expanded);
    const fuzzy = isSemver ? null : fuzzyCorrect(raw);
    const fuzzyExpanded = fuzzy ? expandAliases(fuzzy) : null;
    const fuzzySimplified = fuzzyExpanded ? simplifyQuery(fuzzyExpanded) : null;

    const termInfo = makeTermGroups(simplified, expanded, raw, fuzzy);
    const ctx: ScoreContext = {
      simplified,
      terms: termInfo.flat,
      termGroups: termInfo.groups,
      exactQueries: [
        raw,
        expanded,
        simplified,
        fuzzy ?? "",
        fuzzyExpanded ?? "",
        fuzzySimplified ?? "",
      ].filter(Boolean),
      semver: isSemver ? (raw.startsWith("v") ? raw : `v${raw}`) : null,
    };

    // Query variants: main queries first; token subqueries for recall on long queries.
    const variants: Array<{ text: string; take: number }> = [];
    const addVariant = (text: string, take: number) => {
      const normalized = normalize(text);
      if (!normalized) return;
      if (!variants.some((variant) => variant.text === normalized)) {
        variants.push({ text: normalized, take });
      }
    };
    addVariant(raw, 12);
    addVariant(expanded, 12);
    addVariant(simplified, 10);
    if (fuzzy) addVariant(fuzzy, 10);
    if (fuzzySimplified) addVariant(fuzzySimplified, 8);
    if (ctx.semver) addVariant(ctx.semver, 10);
    const subTokens: string[] = [];
    const addSubTokens = (source: string) => {
      for (const token of tokenize(source)) {
        if (FILLER.has(token)) continue;
        if (HAS_CJK(token) ? token.length < 2 : token.length < 3) continue;
        if (!subTokens.includes(token)) subTokens.push(token);
      }
    };
    addSubTokens(raw);
    addSubTokens(expanded);
    addSubTokens(simplified);
    addSubTokens(fuzzy ?? "");
    for (const token of subTokens.slice(0, 6)) {
      if (token !== raw && token !== expanded && token !== simplified) {
        addVariant(token, 8);
      }
    }

    // Run searches in parallel and keep the best Pagefind score per result id.
    const found = new Map<string, Candidate>();
    const searches = await Promise.all(
      variants.map(async (variant) => {
        try {
          const response = await pf.search(variant.text);
          return { variant, results: response.results.slice(0, variant.take), failed: false };
        } catch {
          return { variant, results: [], failed: true };
        }
      }),
    );
    if (searches.length > 0 && searches.every((search) => search.failed)) {
      // A broken Pagefind runtime must surface as the retryable error state, not
      // as a silent "No results" for every query.
      throw new Error("Search is unavailable.");
    }
    for (const { variant, results } of searches) {
      for (const result of results) {
        let entry = found.get(result.id);
        if (!entry) {
          entry = { bestPf: 0, result, variants: [] };
          found.set(result.id, entry);
        }
        entry.variants.push(variant.text);
        if ((result.score ?? 0) > entry.bestPf) entry.bestPf = result.score ?? 0;
      }
    }

    const loaded = await Promise.all(
      [...found.values()].map(async (entry) => {
        try {
          const data = await entry.result.data();
          return { ...entry, data };
        } catch {
          return null;
        }
      }),
    );
    if (loaded.some((entry) => entry === null)) {
      // A partial fragment failure would silently drop candidates; surface the
      // retryable error instead of returning a misleading result set.
      throw new Error("Search results could not be loaded.");
    }
    const byUrl = new Map<string, Candidate>();
    for (const entry of loaded) {
      if (!entry?.data?.url) continue;
      const previous = byUrl.get(entry.data.url);
      if (!previous) {
        byUrl.set(entry.data.url, entry);
      } else {
        previous.bestPf = Math.max(previous.bestPf, entry.bestPf);
        previous.variants.push(...entry.variants);
        if ((entry.data.sub_results?.length ?? 0) > (previous.data?.sub_results?.length ?? 0)) {
          previous.data = entry.data;
        }
      }
    }

    const scored = [...byUrl.values()]
      .map((entry) => {
        const data = entry.data;
        if (!data) throw new Error("search candidate has no data");
        return { ...entry, data, parts: scoreCandidate(data, ctx, entry.bestPf) };
      })
      // Pagefind can return fuzzy candidates for nonsense tokens. Keep only pages
      // where at least one query term actually matches the title, path, headings
      // or cleaned body; leave nonsense queries in the zero-results state.
      .filter(
        (entry) =>
          entry.parts.exactRaw ||
          entry.parts.exactCompact ||
          entry.parts.titleCov > 0 ||
          entry.parts.slugCov > 0 ||
          entry.parts.slugExact ||
          entry.parts.contentCov > 0 ||
          entry.parts.headingExact,
      );
    scored.sort(
      (a, b) =>
        (b.parts?.score ?? 0) - (a.parts?.score ?? 0) ||
        b.bestPf - a.bestPf ||
        a.data.url.localeCompare(b.data.url),
    );
    const top = scored.slice(0, limit);

    const results: SearchResult[] = top.map((entry) => {
      const data = entry.data;
      const parts = entry.parts;
      if (!parts) throw new Error("search candidate was not scored");
      const title = data.meta?.title || data.sub_results?.[0]?.title || data.url;
      const sections = parts.matchedSections
        .filter((section) => section.url && section.url.includes("#"))
        .map((section) => ({
          url: section.url,
          title: section.title || section.url,
          snippet: cleanPlainExcerpt(section.plain_excerpt || section.excerpt || ""),
        }));
      return {
        url: data.url,
        title,
        category: asCategory(data.meta?.category),
        kind: isKind(data.meta?.kind) ? data.meta.kind : "index",
        score: Number(parts.score.toFixed(3)),
        snippet: makeSnippet(data.content || "", ctx.terms, title),
        sections,
      };
    });

    // Group consecutive results by category so display order equals ranking order.
    const groups: SearchGroup[] = [];
    for (const result of results) {
      const last = groups[groups.length - 1];
      if (last && last.category === result.category) last.results.push(result);
      else groups.push({ category: result.category, results: [result] });
    }

    return {
      query: raw,
      expanded,
      simplified,
      fuzzy,
      terms: ctx.terms,
      results,
      groups,
      tookMs: Math.round((performance.now() - started) * 10) / 10,
    };
  }

  return { search, vocabSize: vocab.length };
}

/** Pages listed when a Browse category is opened without a query. */
export function pagesInCategory(pages: SearchPage[], category: SearchCategory): SearchPage[] {
  return pages
    .filter((page) => {
      if (page.category !== category) return false;
      // Guides keeps its Introduction index; the other category indexes would
      // duplicate the child pages listed right below them.
      if (category === "Guides") return true;
      return page.kind !== "index";
    })
    .sort((a, b) => a.title.localeCompare(b.title, pageLocale(pages)));
}

function pageLocale(pages: SearchPage[]): string {
  return pages.some((page) => page.url.startsWith("/zh/")) ? "zh-CN" : "en";
}

export type HighlightPart = { text: string; match: boolean };

/**
 * Split display text into matched/unmatched runs for the UI's `<mark>` render.
 * Matching mirrors the query layer: case-insensitive, CJK substrings, Latin
 * word boundaries; longer terms win at the same position.
 */
export function highlightParts(text: string, terms: string[]): HighlightPart[] {
  const unique = [...new Set(terms.map((term) => normalize(term)))]
    .filter((term) => (HAS_CJK(term) ? term.length >= 2 : term.length >= 3))
    .sort((a, b) => b.length - a.length);
  if (!text || unique.length === 0) return [{ text, match: false }];
  const pattern = unique
    .map((term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return HAS_CJK(term) ? escaped : `(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`;
    })
    .join("|");
  const parts: HighlightPart[] = [];
  const re = new RegExp(`(${pattern})`, "gi");
  let lastIndex = 0;
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > lastIndex) parts.push({ text: text.slice(lastIndex, index), match: false });
    parts.push({ text: match[0], match: true });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex), match: false });
  return parts.length > 0 ? parts : [{ text, match: false }];
}

/** Quick links shown before typing (localized by the pages catalog). */
export const QUICK_LINK_PATHS = [
  "/docs/getting-started/",
  "/docs/resources/design-md/",
  "/docs/resources/registry/",
  "/docs/resources/changelog/",
] as const;
