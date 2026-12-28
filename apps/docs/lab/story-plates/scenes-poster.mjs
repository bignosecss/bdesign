// Swiss poster plates (Mode D): big type on a strict grid, one flat pink field
// and hairline rules. Pure: (step, k, rng) -> SVG string.

import { t, ln, path, rect, circle, arrowHead, r2 } from "./kit.mjs";

function source(k, rng) {
  let out = "";
  out += t(k, 84, 214, "DESIGN.md", {
    sans: true,
    size: 74,
    weight: 700,
    fill: "var(--content-primary)",
    ls: "-2.4",
  });
  const barH = Math.max(32, 54 * k.accent);
  out += rect(k, 84, 246, 632, barH, { fill: "var(--accent-base)" });
  out += t(k, 700, 246 + barH / 2 + 4, "source", {
    size: 11,
    fill: "var(--accent-foreground)",
    anchor: "end",
    weight: 600,
    ls: 1.6,
  });

  const cols = [
    ["styles.css", "css"],
    ["tailwind.css", "css"],
    ["tokens.json", "json"],
    ["tokens.d.ts", "ts"],
  ];
  const colW = 147;
  const xs = [84, 246, 408, 570];
  const centers = xs.map((x) => x + colW / 2);
  const busY = 344;
  out += ln(k, 400, 246 + barH, 400, busY, { opacity: 0.75, w: 1.4 });
  out += ln(k, centers[0], busY, centers[3], busY, { opacity: 0.75, w: 1.4 });
  for (let i = 0; i < 4; i += 1) {
    const x = xs[i];
    out += ln(k, centers[i], busY, centers[i], 362, { opacity: 0.75, w: 1.4 });
    out += arrowHead(k, centers[i], 368, 90, 7, "var(--content-primary)", 0.8);
    out += ln(k, x, 378, x + colW, 378, { w: 1.4 });
    out += t(k, x, 400, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
    });
    out += t(k, x, 424, cols[i][0], {
      size: 13.5,
      weight: 600,
      fill: "var(--content-primary)",
    });
    const lines = 2 + Math.round(k.density * 2 + rng());
    for (let j = 0; j < lines; j += 1) {
      const w = (0.35 + rng() * 0.55) * colW;
      out += rect(k, x, 442 + j * 13, w, 4.5, {
        rx: 2.25,
        fill: "var(--content-secondary)",
        opacity: 0.32,
      });
    }
    out += t(k, x, 452 + lines * 13 + 6, cols[i][1], {
      size: 10,
      fill: "var(--content-tertiary)",
    });
  }
  out += ln(k, 84, 644, 716, 644, { stroke: "var(--border-default)", w: 1 });
  out += t(k, 716, 696, "1 → 4", {
    sans: true,
    size: 36,
    weight: 700,
    fill: "var(--content-primary)",
    anchor: "end",
  });
  out += t(k, 84, 694, "one file in", {
    size: 11,
    fill: "var(--content-secondary)",
  });
  return out;
}

function roles(k, rng) {
  const names = ["variant", "size", "tone", "state"];
  let out = "";
  for (let i = 0; i < 4; i += 1) {
    const top = 112 + i * 146;
    const cy = top + 82;
    out += ln(k, 84, top, 716, top, { w: 1.4 });
    out += t(k, 84, top + 26, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
    });
    out += t(k, 84, top + 96, names[i], {
      sans: true,
      size: 40,
      weight: 700,
      fill: "var(--content-primary)",
    });
    if (i === 0) {
      const pw = 150 * (0.85 + 0.15 * k.accent) * (0.92 + rng() * 0.16);
      out += rect(k, 392, cy - 26, pw, 52, {
        rx: 26,
        fill: "var(--accent-base)",
      });
      out += t(k, 392 + pw / 2, cy + 6, "Button", {
        sans: true,
        size: 15,
        weight: 600,
        fill: "var(--accent-foreground)",
        anchor: "middle",
      });
      out += rect(k, 558, cy - 26, 146, 52, {
        rx: 26,
        stroke: "var(--content-primary)",
        w: 1.8,
      });
    } else if (i === 1) {
      const defs = [
        { x: 392, w: 60 * (0.9 + rng() * 0.2), h: 26 },
        { x: 470, w: 84 * (0.9 + rng() * 0.2), h: 38 },
        { x: 572, w: 104 * (0.9 + rng() * 0.2), h: 50 },
      ];
      for (const d of defs) {
        out += rect(k, d.x, cy - d.h / 2, d.w, d.h, {
          rx: d.h / 2,
          fill: "var(--surface-default)",
          stroke: "var(--content-primary)",
          w: 1.8,
        });
      }
    } else if (i === 2) {
      const fills = [
        "var(--content-primary)",
        "var(--accent-text)",
        "var(--surface-raised)",
        "var(--border-strong)",
      ];
      fills.forEach((fill, j) => {
        out += circle(k, 414 + j * 76, cy, 22, {
          fill,
          stroke: j === 2 || j === 3 ? "var(--border-strong)" : null,
          w: 1.2,
        });
      });
    } else {
      out += rect(k, 392, cy - 19, 110, 38, {
        rx: 19,
        fill: "var(--surface-default)",
        stroke: "var(--content-primary)",
        w: 1.8,
      });
      out += rect(k, 520, cy - 19, 110, 38, {
        rx: 19,
        fill: "var(--surface-default)",
        stroke: "var(--content-primary)",
        w: 1.8,
      });
      out += rect(k, 515, cy - 24, 120, 48, {
        rx: 24,
        stroke: "var(--accent-text)",
        w: 1.8,
      });
    }
  }
  out += ln(k, 84, 696, 716, 696, { w: 1.4 });
  out += t(k, 716, 722, "roles, not styles", {
    size: 11,
    fill: "var(--content-secondary)",
    anchor: "end",
  });
  return out;
}

function verify(k, rng) {
  let out = "";
  out += t(k, 84, 134, "$ pnpm check", {
    size: 15,
    weight: 600,
    fill: "var(--content-primary)",
  });
  out += t(k, 392, 134, "exit 0", {
    size: 11,
    fill: "var(--accent-text)",
    anchor: "end",
    weight: 600,
  });
  const names = ["structure", "contrast", "parity", "freshness"];
  for (let i = 0; i < 4; i += 1) {
    const y = 222 + i * 122;
    out += t(k, 84, y, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
    });
    out += t(k, 84, y + 46, names[i], {
      sans: true,
      size: 36,
      weight: 700,
      fill: "var(--content-primary)",
      ls: "-0.6",
    });
    out += ln(k, 84, y + 68, 392, y + 68, {
      stroke: "var(--content-primary)",
      opacity: 0.35,
      w: 1.1,
    });
  }
  out += t(k, 84, 676, "verified by script", {
    size: 11,
    fill: "var(--accent-text)",
    weight: 600,
  });

  // Pink field with the check.
  out += rect(k, 428, 96, 288, 620, { fill: "var(--accent-base)" });
  out += t(k, 452, 134, "PASS", {
    size: 12,
    weight: 600,
    fill: "var(--accent-foreground)",
    ls: 3,
  });
  const wobble = (rng() - 0.5) * 4;
  out += path(k, `M${r2(486 + wobble)} 404L${r2(548 + wobble)} 466L${r2(660 - wobble)} 288`, {
    stroke: "var(--accent-foreground)",
    w: 42 * Math.min(1.2, 0.6 + k.stroke * 0.4),
    cap: "butt",
    join: "miter",
    raw: true,
  });
  out += t(k, 452, 688, "pnpm check", {
    size: 11,
    weight: 600,
    fill: "var(--accent-foreground)",
  });
  return out;
}

function docs(k, rng) {
  const levels = Math.max(3, Math.min(5, Math.round(4 + (k.density - 1) * 2)));
  let out = "";
  for (let i = 0; i < levels; i += 1) {
    const x = 84 + i * 58;
    const y = 112 + i * 58;
    const w = 632 - i * 116;
    const h = 576 - i * 116;
    const inner = i === levels - 1;
    out += rect(k, x, y, w, h, {
      rx: 14 - i * 2,
      fill: "var(--surface-default)",
      stroke: "var(--content-primary)",
      w: i === 0 ? 2.4 : 1.8,
    });
    if (i === 0) {
      out += t(k, x + 22, y + 34, "bdesign", {
        sans: true,
        size: 14,
        weight: 700,
        fill: "var(--content-primary)",
      });
      out += t(k, x + w - 22, y + 34, "apps/docs", {
        size: 10,
        fill: "var(--content-tertiary)",
        anchor: "end",
      });
    } else {
      out += rect(k, x + 20, y + 20, Math.max(24, 46 - i * 6), 6, {
        rx: 3,
        fill: "var(--content-primary)",
        opacity: 0.85,
      });
      out += rect(k, x + w - 20 - 30, y + 21, 30, 4, {
        rx: 2,
        fill: "var(--content-secondary)",
        opacity: 0.4,
      });
    }
    if (inner) {
      const hw = Math.max(40, w * 0.42 * (0.86 + rng() * 0.24));
      const hY = y + h * 0.3;
      out += rect(k, x + 22, hY, Math.min(hw, w - 44), 12, {
        rx: 6,
        fill: "var(--content-primary)",
      });
      out += rect(k, x + 22, hY + 21, Math.min(hw * 0.66, w - 44), 12, {
        rx: 6,
        fill: "var(--content-primary)",
      });
      out += rect(k, x + 22, hY + 46, Math.min(hw * 0.8, w - 44), 4.5, {
        rx: 2.25,
        fill: "var(--content-secondary)",
        opacity: 0.34,
      });
    }
    const bw = Math.max(
      30,
      Math.min(122 * (0.85 + 0.15 * k.accent) * (0.88 + rng() * 0.24), w * 0.3),
    );
    const bh = Math.max(14, Math.min(32, h * 0.12));
    out += rect(k, x + 22, y + h - 20 - bh, bw, bh, {
      rx: bh / 2,
      fill: "var(--accent-base)",
    });
    if (bw > 60) {
      out += rect(k, x + 22 + bw * 0.26, y + h - 20 - bh / 2 - 1.5, bw * 0.48, 3, {
        rx: 1.5,
        fill: "var(--accent-foreground)",
        opacity: 0.6,
      });
    }
  }
  out += t(k, 84, 720, "built with bdesign", {
    size: 10.5,
    fill: "var(--content-secondary)",
  });
  out += t(k, 716, 720, "tokens + components", {
    size: 10.5,
    fill: "var(--content-secondary)",
    anchor: "end",
  });
  return out;
}

export function posterScene(step, k, rng) {
  switch (step) {
    case 0:
      return source(k, rng);
    case 1:
      return roles(k, rng);
    case 2:
      return verify(k, rng);
    default:
      return docs(k, rng);
  }
}
