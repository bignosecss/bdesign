import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as nextTick } from "node:timers/promises";
import { evaluateRecords, evaluateUnique, makeCheck } from "./lib/check-utils.mjs";
import {
  aggregateGate,
  computeVerdict,
  exitCodeForVerdict,
  formatGateLine,
} from "./lib/report.mjs";
import { buildCommandLine, renderBaselineNotes, renderSummaryText } from "./lib/render.mjs";
import {
  formatRunId,
  mapLimit,
  sha256Hex,
  slugifyPath,
  tsvCell,
  uniqueSlugs,
} from "./lib/util.mjs";

test("gate aggregation and verdict rules: fail beats unmeasured, unmeasured never pass", () => {
  assert.equal(aggregateGate([{ result: "pass" }, { result: "pass" }]), "pass");
  assert.equal(aggregateGate([{ result: "pass" }, { result: "unmeasured" }]), "unmeasured");
  assert.equal(aggregateGate([{ result: "unmeasured" }, { result: "fail" }]), "fail");
  assert.equal(aggregateGate([]), "unmeasured");
  assert.equal(computeVerdict([{ result: "pass" }, { result: "pass" }]), "PASS");
  assert.equal(computeVerdict([{ result: "pass" }, { result: "unmeasured" }]), "UNMEASURED");
  assert.equal(computeVerdict([{ result: "unmeasured" }, { result: "fail" }]), "FAIL");
  assert.equal(computeVerdict([]), "UNMEASURED");
  assert.equal(exitCodeForVerdict("PASS"), 0);
  assert.equal(exitCodeForVerdict("FAIL"), 1);
  assert.equal(exitCodeForVerdict("UNMEASURED"), 1);
  assert.equal(exitCodeForVerdict("FAIL", { reportOnly: true }), 0);
  assert.equal(
    formatGateLine({
      id: "G2",
      name: "Raw head",
      result: "fail",
      checks: [
        makeCheck("canonical-count-one", "fail", "49 violation(s)"),
        makeCheck("hreflang", "unmeasured", "not run"),
      ],
    }),
    "G2 Raw head: fail (failed: canonical-count-one; unmeasured: hreflang)",
  );
});

test("record checks treat fetch failures as unmeasured and record failures as violations", () => {
  const records = [
    { url: "https://x/a/", status: 200, title: "Same", fetchError: null },
    { url: "https://x/b/", status: 200, title: "Same", fetchError: null },
    { url: "https://x/c/", status: null, title: null, fetchError: "timeout" },
  ];
  const unique = evaluateUnique("title-unique", records, "title");
  assert.equal(unique.result, "fail");
  assert.equal(unique.duplicateCount, 1);
  assert.equal(unique.unmeasuredCount, 1);
  const emptyStatuses = evaluateRecords("member-200", records, (record) =>
    record.status === 200 ? { ok: true } : { ok: false, reason: "status" },
  );
  assert.equal(emptyStatuses.result, "unmeasured");
  const failed = evaluateRecords(
    "member-200",
    [records[0], { ...records[0], status: 404 }],
    (record) =>
      record.status === 200 ? { ok: true } : { ok: false, reason: `status ${record.status}` },
  );
  assert.equal(failed.result, "fail");
  assert.equal(failed.violationCount, 1);
  assert.equal(failed.violations[0].reason, "status 404");
});

test("util helpers are deterministic and bounded", async () => {
  assert.match(formatRunId(new Date("2026-12-25T01:02:03.456Z")), /^2026-12-25T01:02:03Z$/);
  assert.equal(slugifyPath("/"), "index");
  assert.equal(slugifyPath("/docs/components/button/"), "docs_components_button");
  assert.equal(slugifyPath("/zh/docs/components/button/"), "zh_docs_components_button");
  const slugs = uniqueSlugs(["/a b/", "/a_b/", "/a-b/"]);
  assert.equal(slugs.get("/a b/"), "a_b");
  assert.equal(slugs.get("/a_b/"), "a_b_2");
  assert.equal(slugs.get("/a-b/"), "a-b");
  assert.equal(tsvCell("a\tb\nc"), "a b c");
  assert.equal(tsvCell(null), "");
  assert.equal(tsvCell(0), "0");
  assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  const ordered = await mapLimit([9, 8, 7, 6, 5, 4, 3, 2, 1], 3, async (value) => {
    await nextTick();
    return value * 2;
  });
  assert.deepEqual(ordered, [18, 16, 14, 12, 10, 8, 6, 4, 2]);
});

test("summary and baseline renderers include verdict, gate table, per-URL rows and limitations", () => {
  const urlSet = { name: "current", urls: ["/", "/docs/"] };
  const gates = [
    {
      id: "G1",
      name: "Indexable set",
      result: "pass",
      evidence: ["set-diff.txt"],
      checks: [makeCheck("member-200", "pass", "0 violation(s)")],
    },
    {
      id: "G2",
      name: "Raw head",
      result: "fail",
      evidence: ["records.jsonl"],
      checks: [makeCheck("canonical-count-one", "fail", "2 violation(s), 0 unmeasured")],
    },
  ];
  const records = [
    {
      url: "https://x/",
      status: 200,
      finalUrl: "https://x/",
      canonicalCount: 0,
      canonical: null,
      canonicalStatus: null,
      jsonLdErrors: null,
      rawTextLength: 100,
      ttfbMs: 20,
      bytes: 1000,
    },
    {
      url: "https://x/docs/",
      status: 200,
      finalUrl: "https://x/docs/",
      canonicalCount: 1,
      canonical: "https://x/docs/",
      canonicalStatus: 200,
      jsonLdErrors: 0,
      rawTextLength: 200,
      ttfbMs: null,
      bytes: 2000,
    },
  ];
  const lagging = {
    fieldCwv: { result: "unmeasured", reason: "no CrUX key" },
    gsc: { result: "unmeasured", reason: "no GSC token" },
  };
  const summary = renderSummaryText({
    runId: "2026-12-25T03:00:00Z",
    siteOrigin: "https://x",
    fetchOrigin: "https://x",
    urlSetPath: "apps/docs/seo/urls.current.json",
    urlSet,
    indexableSetHash: "sha256:abc",
    mode: "baseline",
    commandLine: "node apps/docs/scripts/seo/audit.mjs --baseline",
    outLabel: "apps/docs/seo/baseline",
    verdict: "FAIL",
    gates,
    records,
    lagging,
    artifacts: ["run.json", "summary.txt"],
  });
  assert.ok(summary.includes("Verdict: FAIL"));
  assert.ok(summary.includes("Indexable set: 2 URLs, hash sha256:abc"));
  assert.ok(summary.includes("| G2 Raw head | fail | records.jsonl |"));
  assert.ok(summary.includes("canonical-count-one: 2 violation(s), 0 unmeasured"));
  assert.ok(
    summary.includes("| https://x/docs/ | 200 | same | 1 | self | 200 | 0 | 200 | null | 2000 |"),
  );
  assert.ok(summary.includes("Field CWV p75: unmeasured — no CrUX key"));
  assert.ok(summary.includes("## Artifacts"));

  const notes = renderBaselineNotes({
    commandLine: "node apps/docs/scripts/seo/audit.mjs --origin https://x --baseline",
    runId: "2026-12-25T03:00:00Z",
    siteOrigin: "https://x",
    fetchOrigin: "https://x",
    urlSetPath: "apps/docs/seo/urls.current.json",
    urlSet,
    indexableSetHash: "sha256:abc",
    userAgent: "SEO-Audit/1.0",
    tools: { node: "v22.23.4", curl: "8.5.0", lhci: "0.18.0", lhciSource: "npx-pinned" },
    verdict: "FAIL",
    gates,
    limitations: ["Lab CWV (G6): unmeasured — earlier technical gate failed"],
    artifacts: ["baseline.txt"],
  });
  assert.ok(
    notes.includes("Command: node apps/docs/scripts/seo/audit.mjs --origin https://x --baseline"),
  );
  assert.ok(notes.includes("Indexable set hash: sha256:abc"));
  assert.ok(notes.includes("Verdict: FAIL"));
  assert.ok(
    notes.includes("- G2 Raw head: fail — canonical-count-one: 2 violation(s), 0 unmeasured"),
  );
  assert.ok(notes.includes("Known limitations:"));
  assert.equal(
    buildCommandLine("apps/docs/scripts/seo/audit.mjs", ["--urls", "a b.json"]),
    'node apps/docs/scripts/seo/audit.mjs --urls "a b.json"',
  );
});
