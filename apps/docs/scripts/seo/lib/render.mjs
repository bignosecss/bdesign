/** Human-readable summary.txt and baseline.txt renderers (plain text; no .md files). */

function quoteArg(arg) {
  return /[\s"'\\]/.test(arg) ? JSON.stringify(arg) : arg;
}

export function buildCommandLine(scriptLabel, rawArgs) {
  return ["node", scriptLabel, ...rawArgs.map(quoteArg)].join(" ");
}

function cell(value) {
  if (value === null || value === undefined) return "null";
  return String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function gateNotes(gate) {
  const bad = gate.checks
    .filter((check) => check.result !== "pass")
    .map((check) => `${check.name}: ${check.detail}`);
  if (bad.length > 0) return bad.join("; ");
  return `${gate.checks.length}/${gate.checks.length} checks pass`;
}

export function renderSummaryText({
  runId,
  siteOrigin,
  fetchOrigin,
  urlSetPath,
  urlSet,
  indexableSetHash,
  mode,
  commandLine,
  outLabel,
  verdict,
  gates,
  records,
  lagging,
  artifacts,
}) {
  const date = runId.slice(0, 10);
  const lines = [];
  lines.push(`# SEO gate report — ${siteOrigin} — ${date}`);
  lines.push("");
  lines.push(`Verdict: ${verdict}`);
  lines.push(`Indexable set: ${urlSet.urls.length} URLs, hash ${indexableSetHash}`);
  if (mode === "baseline") {
    lines.push(`Baseline: ${commandLine}`);
    lines.push(`Baseline artifacts: ${outLabel}`);
  } else {
    lines.push("Baseline: apps/docs/seo/baseline/ (frozen 2026-12-25)");
    lines.push(`Command: ${commandLine}`);
    lines.push(`Artifacts: ${outLabel}`);
  }
  lines.push(
    `Change: ${
      mode === "baseline" ? "none (pre-change baseline)" : "local gate run against current export"
    }    Window: ${date} → ${date} (single run)`,
  );
  lines.push(`URL set: ${urlSetPath} (${urlSet.name}); fetch origin: ${fetchOrigin}`);
  lines.push("");
  lines.push("| Gate | Result | Evidence | Notes |");
  lines.push("| --- | --- | --- | --- |");
  for (const gate of gates) {
    lines.push(
      `| ${gate.id} ${gate.name} | ${gate.result} | ${gate.evidence.join(", ")} | ${gateNotes(gate)} |`,
    );
  }
  lines.push("");

  const failed = [];
  const unmeasured = [];
  for (const gate of gates) {
    for (const check of gate.checks) {
      if (check.result === "fail") {
        failed.push(`- ${gate.id} ${gate.name} / ${check.name}: ${check.detail}`);
      } else if (check.result === "unmeasured") {
        unmeasured.push(`- ${gate.id} ${gate.name} / ${check.name}: ${check.detail}`);
      }
    }
  }
  lines.push("## Failed checks");
  if (failed.length === 0) lines.push("- none");
  else lines.push(...failed);
  lines.push("");
  lines.push("## Unmeasured");
  if (unmeasured.length === 0) lines.push("- none");
  else lines.push(...unmeasured);
  lines.push(`- Field CWV p75: unmeasured — ${lagging.fieldCwv.reason}`);
  lines.push(`- GSC indexing/clicks: unmeasured — ${lagging.gsc.reason}`);
  lines.push("");
  lines.push("## Per-URL detail");
  lines.push("");
  lines.push(
    "| URL | Status | Final URL | Canonical count | Canonical | Canonical status | JSON-LD errors | Raw text | TTFB ms | Bytes |",
  );
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const record of records) {
    const finalUrl =
      record.finalUrl === record.url ? "same" : record.finalUrl === null ? "null" : record.finalUrl;
    const canonical =
      record.canonical === record.url
        ? "self"
        : record.canonical === null
          ? "null"
          : record.canonical;
    lines.push(
      `| ${cell(record.url)} | ${cell(record.status)} | ${cell(finalUrl)} | ${cell(record.canonicalCount)} | ${cell(canonical)} | ${cell(record.canonicalStatus)} | ${cell(record.jsonLdErrors)} | ${cell(record.rawTextLength)} | ${cell(record.ttfbMs)} | ${cell(record.bytes)} |`,
    );
  }
  lines.push("");
  lines.push("## Lagging watch (not a gate)");
  lines.push(`- Field CWV p75: unmeasured — ${lagging.fieldCwv.reason}`);
  lines.push(`- GSC indexing/clicks: unmeasured — ${lagging.gsc.reason}`);
  lines.push("");
  lines.push("## Artifacts");
  for (const artifact of artifacts) lines.push(`- ${artifact}`);
  lines.push("");
  return lines.join("\n");
}

export function renderBaselineNotes({
  commandLine,
  runId,
  siteOrigin,
  fetchOrigin,
  urlSetPath,
  urlSet,
  indexableSetHash,
  userAgent,
  tools,
  verdict,
  gates,
  limitations,
  artifacts,
}) {
  const lines = [];
  lines.push("SEO baseline record — bdesign docs");
  lines.push("==================================");
  lines.push("");
  lines.push(`Date (UTC): ${runId}`);
  lines.push(`Command: ${commandLine}`);
  lines.push(`Site origin: ${siteOrigin}`);
  lines.push(`Fetch origin: ${fetchOrigin}`);
  lines.push(`User agent: ${userAgent}`);
  lines.push(`URL set: ${urlSetPath} (${urlSet.urls.length} URLs)`);
  lines.push(`Indexable set hash: ${indexableSetHash}`);
  lines.push(
    `Tools: node ${tools.node}; curl ${tools.curl ?? "unmeasured"}; lhci ${tools.lhci} (${tools.lhciSource})`,
  );
  lines.push(`Verdict: ${verdict}`);
  lines.push("");
  lines.push("Gate results:");
  for (const gate of gates) {
    lines.push(`- ${gate.id} ${gate.name}: ${gate.result} — ${gateNotes(gate)}`);
  }
  lines.push("");
  lines.push("Known limitations:");
  for (const item of limitations) lines.push(`- ${item}`);
  lines.push("");
  lines.push("Artifacts:");
  for (const artifact of artifacts) lines.push(`- ${artifact}`);
  lines.push("");
  return lines.join("\n");
}
