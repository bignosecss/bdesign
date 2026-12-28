// Flat print-proof plates (Mode B drawing): specimen sheets, a press proof
// sheet and a printed page mock. Each scene is pure: (k, rng) -> SVG string.

import { t, ln, path, rect, circle, arrowHead, r2 } from "./kit.mjs";

function source(k, rng) {
  const rows = ["color", "type", "space", "shape", "motion", "prose"];
  const rowCount = Math.max(3, Math.min(6, Math.round(4 + (k.density - 1) * 4)));
  let out = "";
  out += t(k, 84, 122, "single source", {
    size: 10.5,
    fill: "var(--content-tertiary)",
    ls: 1.6,
  });
  out += t(k, 84, 176, "DESIGN.md", {
    sans: true,
    size: 42,
    weight: 700,
    fill: "var(--content-primary)",
    ls: "-1.2",
  });
  out += t(k, 84, 202, "tokens · JSON · types", {
    size: 11.5,
    fill: "var(--content-secondary)",
  });

  // Master sheet with a pink masthead.
  const mx = 96;
  const my = 232;
  const mw = 300;
  const mh = 408;
  out += rect(k, mx, my, mw, mh, {
    rx: 8,
    fill: "var(--surface-default)",
    stroke: "var(--border-strong)",
    w: 1.3,
  });
  out += path(
    k,
    `M${mx + 8} ${my}H${mx + mw - 8}A8 8 0 0 1 ${mx + mw} ${my + 8}V${my + 88}H${mx}V${
      my + 8
    }A8 8 0 0 1 ${mx + 8} ${my}Z`,
    { fill: "var(--accent-base)", stroke: null },
  );
  out += t(k, mx + 20, my + 56, "DESIGN.md", {
    sans: true,
    size: 26,
    weight: 700,
    fill: "var(--accent-foreground)",
    ls: "-0.6",
  });
  out += t(k, mx + 20, my + 74, "alpha · spec + tokens", {
    size: 9.5,
    fill: "var(--accent-foreground)",
    opacity: 0.7,
  });
  const rowTop = my + 114;
  const rowStep = Math.min(52, 280 / rowCount);
  for (let i = 0; i < rowCount; i += 1) {
    const y = rowTop + i * rowStep;
    out += t(k, mx + 20, y, rows[i % rows.length], {
      size: 11.5,
      fill: "var(--content-primary)",
      weight: 600,
    });
    out += ln(k, mx + 104, y - 4, mx + mw - 26, y - 4, {
      stroke: "var(--border-default)",
      w: 1,
    });
  }
  const footY = my + mh - 22;
  out += t(k, mx + 20, footY, "single source of truth", {
    size: 9.5,
    fill: "var(--content-tertiary)",
  });
  for (let i = 0; i < 3; i += 1) {
    out += rect(k, mx + mw - 62 + i * 15, footY - 10, 10, 10, {
      rx: 1.5,
      fill: ["var(--content-primary)", "var(--accent-base)", "var(--accent-text)"][i],
      stroke: "var(--border-default)",
      w: 0.6,
    });
  }

  // Four derived strips, fed by one bus.
  const files = [
    ["styles.css", "css variables", "css"],
    ["tailwind.css", "tailwind bridge", "css"],
    ["tokens.json", "token values", "json"],
    ["tokens.d.ts", "typed names", "ts"],
  ];
  const sx = 446;
  const sw = 258;
  const sh = 76;
  const sy0 = 238;
  const gap = 22;
  const busX = 420;
  const busFrom = my + mh / 2;
  const centers = [];
  for (let i = 0; i < files.length; i += 1) {
    const jx = sx + (rng() - 0.5) * 3;
    const jy = sy0 + i * (sh + gap) + (rng() - 0.5) * 3.2;
    const rot = (rng() - 0.5) * 1.1;
    centers.push([jx, jy + sh / 2]);
    out += `<g transform="rotate(${r2(rot)} ${r2(jx + sw / 2)} ${r2(jy + sh / 2)})">`;
    out += rect(k, jx, jy, sw, sh, {
      rx: 5,
      fill: "var(--surface-default)",
      stroke: "var(--border-default)",
      w: 1.2,
    });
    out += t(k, jx + 14, jy + 24, `0${i + 1}`, {
      size: 9.5,
      fill: "var(--content-tertiary)",
    });
    out += t(k, jx + 42, jy + 31, files[i][0], {
      size: 13,
      fill: "var(--content-primary)",
      weight: 600,
    });
    out += t(k, jx + 42, jy + 52, files[i][1], {
      size: 10,
      fill: "var(--content-tertiary)",
    });
    out += t(k, jx + sw - 14, jy + 31, files[i][2], {
      size: 10,
      fill: "var(--content-tertiary)",
      anchor: "end",
    });
    out += ln(k, jx + 42, jy + 61, jx + sw - 14, jy + 61, {
      stroke: "var(--border-default)",
      opacity: 0.7,
      w: 0.9,
    });
    out += "</g>";
  }
  out += ln(k, mx + mw, busFrom, busX, busFrom, { opacity: 0.5, w: 1.2 });
  out += circle(k, mx + mw, busFrom, 3.4, { fill: "var(--accent-text)" });
  out += ln(k, busX, centers[0][1], busX, centers[centers.length - 1][1], {
    opacity: 0.5,
    w: 1.2,
  });
  for (const [cx, cy] of centers) {
    out += ln(k, busX, cy, cx - 8, cy, { opacity: 0.5, w: 1.2 });
    out += arrowHead(k, cx - 6, cy, 0, 7, "var(--content-primary)", 0.65);
    out += circle(k, busX, cy, 2.4, {
      fill: "var(--surface-page)",
      stroke: "var(--content-primary)",
      w: 1,
    });
    void cx;
  }
  return out;
}

function roles(k) {
  const ac = k.accent;
  let out = "";

  // Hero sample.
  const pillW = 208 * (0.85 + ac * 0.15);
  const pillX = 100;
  out += rect(k, pillX, 138, pillW, 52, {
    rx: 26,
    fill: "var(--accent-base)",
  });
  out += t(k, pillX + pillW / 2, 171, "Get started", {
    sans: true,
    size: 16,
    weight: 600,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  });
  out += t(k, 100, 216, 'variant="filled" · size="md"', {
    size: 10.5,
    fill: "var(--content-tertiary)",
  });
  out += ln(k, 84, 248, 716, 248, { stroke: "var(--border-default)", w: 1 });

  const rowNames = ["variant", "size", "tone", "state"];
  const centers = [318, 410, 502, 594];
  const sx = 244;
  for (let i = 0; i < rowNames.length; i += 1) {
    const cy = centers[i];
    out += t(k, 100, cy + 5, rowNames[i], {
      size: 14,
      fill: "var(--content-primary)",
      weight: 600,
    });
    if (i === 0) {
      // variant: filled, tonal, outline
      const defs = [
        { fill: "var(--content-primary)", stroke: null },
        { fill: "var(--surface-raised)", stroke: "var(--border-default)" },
        { fill: "none", stroke: "var(--content-primary)" },
      ];
      const caps = ["filled", "tonal", "outline"];
      defs.forEach((d, j) => {
        out += rect(k, sx + j * 108, cy - 15, 88, 30, {
          rx: 15,
          fill: d.fill,
          stroke: d.stroke,
          w: 1.2,
          opacity: j === 2 ? 0.75 : 1,
        });
        out += t(k, sx + j * 108 + 44, cy + 31, caps[j], {
          size: 9.5,
          fill: "var(--content-tertiary)",
          anchor: "middle",
        });
      });
    } else if (i === 1) {
      // size: sm, md, lg capsules
      const defs = [
        { w: 50, h: 20, x: sx },
        { w: 72, h: 30, x: sx + 76 },
        { w: 96, h: 42, x: sx + 176 },
      ];
      const caps = ["sm", "md", "lg"];
      defs.forEach((d, j) => {
        out += rect(k, d.x, cy - d.h / 2, d.w, d.h, {
          rx: d.h / 2,
          fill: "var(--surface-default)",
          stroke: "var(--content-primary)",
          w: 1.3,
        });
        out += t(k, d.x + d.w / 2, cy + 31, caps[j], {
          size: 9.5,
          fill: "var(--content-tertiary)",
          anchor: "middle",
        });
      });
    } else if (i === 2) {
      // tone: ink, accent, neutral discs
      const defs = [
        { r: 11, x: sx + 14, fill: "var(--content-primary)", stroke: null },
        { r: 15, x: sx + 92, fill: "var(--accent-text)", stroke: null },
        { r: 19, x: sx + 186, fill: "var(--surface-raised)", stroke: "var(--border-default)" },
      ];
      const caps = ["ink", "accent", "neutral"];
      defs.forEach((d, j) => {
        out += circle(k, d.x, cy, d.r, {
          fill: d.fill,
          stroke: d.stroke,
          w: 1.2,
        });
        out += t(k, d.x, cy + 36 + (d.r > 15 ? 3 : 0), caps[j], {
          size: 9.5,
          fill: "var(--content-tertiary)",
          anchor: "middle",
        });
      });
    } else {
      // state: default, focus ring, disabled
      out += rect(k, sx, cy - 15, 82, 30, {
        rx: 15,
        fill: "var(--surface-default)",
        stroke: "var(--content-primary)",
        w: 1.3,
      });
      out += rect(k, sx + 108, cy - 15, 82, 30, {
        rx: 15,
        fill: "var(--surface-default)",
        stroke: "var(--content-primary)",
        w: 1.3,
      });
      out += rect(k, sx + 103, cy - 20, 92, 40, {
        rx: 20,
        stroke: "var(--accent-text)",
        w: 1.8,
      });
      out += rect(k, sx + 216, cy - 15, 82, 30, {
        rx: 15,
        fill: "var(--surface-raised)",
        stroke: "var(--border-default)",
        w: 1.2,
        opacity: 0.55,
      });
      const caps = ["default", "focus", "disabled"];
      const xs = [sx + 41, sx + 149, sx + 257];
      caps.forEach((c, j) => {
        out += t(k, xs[j], cy + 31, c, {
          size: 9.5,
          fill: "var(--content-tertiary)",
          anchor: "middle",
        });
      });
    }
    if (i < rowNames.length - 1) {
      out += ln(k, 84, cy + 50, 716, cy + 50, {
        stroke: "var(--border-default)",
        opacity: 0.8,
        w: 1,
      });
    }
  }
  return out;
}

function verify(k, rng) {
  let out = "";
  out += t(k, 84, 150, "$", {
    size: 28,
    fill: "var(--accent-text)",
    weight: 600,
  });
  out += t(k, 108, 150, "pnpm check", {
    size: 28,
    fill: "var(--content-primary)",
    weight: 600,
  });
  out += t(k, 716, 150, "exit 0", {
    size: 12.5,
    fill: "var(--accent-text)",
    anchor: "end",
  });
  out += ln(k, 84, 172, 716, 172, { stroke: "var(--border-default)", w: 1 });

  // Ink-density strip.
  const segs = Math.max(6, Math.min(12, Math.round(8 + (k.density - 1) * 6)));
  const barW = 632;
  const gap = 4;
  const segW = (barW - (segs - 1) * gap) / segs;
  const palette = [
    "var(--content-primary)",
    "var(--accent-base)",
    "var(--accent-text)",
    "var(--surface-raised)",
    "var(--content-secondary)",
    "var(--border-default)",
  ];
  for (let i = 0; i < segs; i += 1) {
    out += rect(k, 84 + i * (segW + gap), 194, segW, 14, {
      rx: 1.5,
      fill: palette[i % palette.length],
      opacity: 0.9,
    });
  }

  const names = ["structure", "contrast", "parity", "freshness"];
  const xs = [166, 322, 478, 634];
  const cy = 330;
  const ticks = Math.max(10, Math.min(28, Math.round(12 + k.density * 8)));
  for (let i = 0; i < names.length; i += 1) {
    const cx = xs[i];
    out += t(k, cx, cy - 68, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
      anchor: "middle",
    });
    let tickPath = "";
    for (let j = 0; j < ticks; j += 1) {
      const a = (j / ticks) * Math.PI * 2;
      const r1 = 45;
      const r2b = j % 3 === 0 ? 51 : 48;
      tickPath += `M${r2(cx + Math.cos(a) * r1)} ${r2(cy + Math.sin(a) * r1)}L${r2(
        cx + Math.cos(a) * r2b,
      )} ${r2(cy + Math.sin(a) * r2b)}`;
    }
    out += `<path d="${tickPath}" fill="none" stroke="var(--content-secondary)" stroke-width="${r2(
      1 * k.stroke,
    )}" opacity="0.5"/>`;
    out += circle(k, cx, cy, 38, { stroke: "var(--accent-text)", w: 1.5 });
    out += ln(k, cx - 54, cy, cx + 54, cy, { stroke: "var(--accent-text)", w: 1.1 });
    out += ln(k, cx, cy - 54, cx, cy + 54, { stroke: "var(--accent-text)", w: 1.1 });
    const disc = 20 * (0.75 + k.accent * 0.25);
    out += circle(k, cx, cy, disc, { fill: "var(--accent-base)" });
    const s = disc / 22;
    out += path(
      k,
      `M${r2(cx - 11 * s)} ${r2(cy + 1 * s)}L${r2(cx - 3 * s)} ${r2(cy + 9 * s)}L${r2(
        cx + 13 * s,
      )} ${r2(cy - 10 * s)}`,
      {
        stroke: "var(--accent-foreground)",
        w: 4.4 * s,
        cap: "round",
        join: "round",
        raw: true,
      },
    );
    out += t(k, cx, 412, names[i], {
      size: 13.5,
      fill: "var(--content-primary)",
      weight: 600,
      anchor: "middle",
    });
    if (i < names.length - 1) {
      out += ln(k, (cx + xs[i + 1]) / 2, 250, (cx + xs[i + 1]) / 2, 436, {
        stroke: "var(--border-default)",
        opacity: 0.7,
        w: 1,
      });
    }
  }

  // PASS stamp.
  const rot = -4 - rng() * 3;
  out += `<g transform="translate(484 512) rotate(${r2(rot)} 106 42)" opacity="0.92">`;
  out += rect(k, 0, 0, 212, 84, { rx: 6, stroke: "var(--accent-text)", w: 2.4 });
  out += rect(k, 6, 6, 200, 72, { rx: 3, stroke: "var(--accent-text)", w: 1 });
  out += t(k, 106, 48, "PASS", {
    sans: true,
    size: 36,
    weight: 700,
    fill: "var(--accent-text)",
    anchor: "middle",
    ls: 6,
  });
  out += t(k, 106, 66, "verified", {
    size: 9,
    fill: "var(--accent-text)",
    anchor: "middle",
    ls: 2.4,
  });
  out += "</g>";

  // Ledger at bottom-left.
  out += ln(k, 84, 512, 380, 512, { stroke: "var(--border-default)", w: 1 });
  for (let i = 0; i < 4; i += 1) {
    const y = 544 + i * 25;
    out += t(k, 100, y, names[i], {
      size: 11,
      fill: "var(--content-secondary)",
    });
    out += ln(k, 244, y - 4, 310, y - 4, {
      stroke: "var(--border-default)",
      opacity: 0.6,
      w: 1,
      dash: "1 4",
    });
    out += t(k, 356, y, "ok", {
      size: 11,
      fill: "var(--accent-text)",
      anchor: "end",
      weight: 600,
    });
  }
  return out;
}

function docs(k) {
  let out = "";
  // Page frame.
  out += rect(k, 150, 112, 500, 552, {
    rx: 12,
    fill: "var(--surface-default)",
    stroke: "var(--border-strong)",
    w: 1.4,
  });
  out += path(k, "M162 112H638A12 12 0 0 1 650 124V154H150V124A12 12 0 0 1 162 112Z", {
    fill: "var(--surface-raised)",
    stroke: null,
  });
  out += ln(k, 150, 154, 650, 154, { stroke: "var(--border-strong)", w: 1.1, opacity: 0.6 });

  // Site chrome.
  out += t(k, 178, 140, "bdesign", {
    sans: true,
    size: 14,
    weight: 700,
    fill: "var(--content-primary)",
  });
  for (const [x, w] of [
    [298, 34],
    [346, 44],
    [404, 50],
  ]) {
    out += rect(k, x, 131, w, 4.5, {
      rx: 2.25,
      fill: "var(--content-secondary)",
      opacity: 0.45,
    });
  }
  out += rect(k, 548, 122, 84, 20, {
    rx: 10,
    fill: "var(--surface-page)",
    stroke: "var(--border-default)",
    w: 1,
  });
  out += circle(k, 561, 132, 2.8, { stroke: "var(--content-tertiary)", w: 1 });

  // Hero.
  out += t(k, 400, 224, "A design system that", {
    sans: true,
    size: 25,
    weight: 700,
    fill: "var(--content-primary)",
    anchor: "middle",
  });
  out += t(k, 400, 254, "verifies itself", {
    sans: true,
    size: 25,
    weight: 700,
    fill: "var(--content-primary)",
    anchor: "middle",
  });
  out += t(k, 400, 280, "semantic tokens · verifiable components", {
    size: 10.5,
    fill: "var(--content-secondary)",
    anchor: "middle",
  });
  const bw = 118 * (0.82 + k.accent * 0.18);
  out += rect(k, 260, 298, bw, 36, { rx: 18, fill: "var(--accent-base)" });
  out += t(k, 260 + bw / 2, 321, "Get started", {
    sans: true,
    size: 12,
    weight: 500,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  });
  const bx = 260 + bw + 12;
  out += rect(k, bx, 298, 150, 36, {
    rx: 18,
    fill: "var(--surface-raised)",
    stroke: "var(--border-default)",
    w: 1,
  });
  out += t(k, bx + 75, 321, "Browse components", {
    sans: true,
    size: 11,
    fill: "var(--content-primary)",
    anchor: "middle",
  });

  // Showcase cards.
  const cardY = 356;
  const cardH = 164;
  const cardXs = [184, 330, 476];
  for (const x of cardXs) {
    out += rect(k, x, cardY, 140, cardH, {
      rx: 8,
      fill: "var(--surface-page)",
      stroke: "var(--border-default)",
      w: 1,
    });
  }
  // Button sample.
  out += rect(k, 214, 420, 80, 28, { rx: 14, fill: "var(--content-primary)" });
  out += t(k, 254, 438, "Save", {
    sans: true,
    size: 10.5,
    fill: "var(--surface-page)",
    anchor: "middle",
  });
  // Card sample.
  out += rect(k, 344, 386, 112, 88, {
    rx: 6,
    fill: "var(--surface-default)",
    stroke: "var(--border-default)",
    w: 1,
  });
  out += rect(k, 356, 400, 44, 5, { rx: 2.5, fill: "var(--content-primary)", opacity: 0.8 });
  out += rect(k, 356, 414, 70, 3.5, { rx: 1.75, fill: "var(--content-secondary)", opacity: 0.4 });
  out += rect(k, 356, 422, 52, 3.5, { rx: 1.75, fill: "var(--content-secondary)", opacity: 0.4 });
  out += rect(k, 356, 440, 36, 12, { rx: 6, stroke: "var(--border-strong)", w: 1 });
  // Badge sample.
  out += rect(k, 500, 414, 76, 26, {
    rx: 13,
    fill: "var(--surface-default)",
    stroke: "var(--content-secondary)",
    w: 1.1,
  });
  out += circle(k, 516, 427, 4, { fill: "var(--accent-text)" });
  out += t(k, 527, 431, "Badge", {
    size: 9.5,
    fill: "var(--content-primary)",
    weight: 600,
  });
  const caps = ["Button", "Card", "Badge"];
  cardXs.forEach((x, i) => {
    out += t(k, x + 70, 540, caps[i], {
      size: 10.5,
      fill: "var(--content-secondary)",
      anchor: "middle",
    });
  });

  // Footer inside page.
  out += ln(k, 178, 574, 622, 574, { stroke: "var(--border-default)", opacity: 0.8, w: 1 });
  out += t(k, 178, 598, "apps/docs", { size: 9.5, fill: "var(--content-tertiary)" });
  out += t(k, 622, 598, "tokens + components", {
    size: 9.5,
    fill: "var(--content-tertiary)",
    anchor: "end",
  });

  // Dogfood callouts outside the page.
  const calls = [
    { label: "headline-xl", lx: 132, ly: 216, tx: 292, ty: 220, side: "left" },
    { label: "accent.base", lx: 132, ly: 326, tx: 266, ty: 322, side: "left" },
    { label: "Badge", lx: 670, ly: 438, tx: 620, ty: 438, side: "right" },
  ];
  for (const c of calls) {
    const from = c.side === "left" ? c.lx + 6 : c.lx - 6;
    const elbowX = c.side === "left" ? (from + c.tx) / 2 : (from + c.tx) / 2;
    out += path(k, `M${from} ${c.ly}H${r2(elbowX)}L${c.tx} ${c.ty}`, {
      opacity: 0.5,
      w: 1.05,
      stroke: "var(--content-secondary)",
    });
    out += circle(k, c.tx, c.ty, 2.8, { fill: "var(--accent-text)" });
    out += t(k, c.lx, c.ly + 4, c.label, {
      size: 10.5,
      fill: "var(--content-secondary)",
      anchor: c.side === "left" ? "end" : "start",
    });
  }
  return out;
}

export function proofScene(step, k, rng) {
  switch (step) {
    case 0:
      return source(k, rng);
    case 1:
      return roles(k);
    case 2:
      return verify(k, rng);
    default:
      return docs(k);
  }
}
