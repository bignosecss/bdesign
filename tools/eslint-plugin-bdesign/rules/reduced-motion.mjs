/** Require reduced-motion neutralisers on component files using data-[starting-style]. */

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require motion-reduce neutralisers in component files using data-[starting-style].",
    },
    schema: [],
    messages: {
      missing:
        "bdesign/reduced-motion: uses data-[starting-style] without {{missing}} — overlays and started-style elements must appear and disappear without fade or transform when prefers-reduced-motion is set (DESIGN.md Motion & Micro-interaction; apps/docs/e2e/motion.spec.ts); add the missing neutraliser classes (motion-reduce:transition-none and motion-reduce:data-[starting-style]: scale/translate/opacity neutralisers).",
    },
  },
  create(context) {
    const filename = (context.filename ?? context.getFilename?.() ?? "").replace(/\\/g, "/");
    const isComponentFile =
      /(?:^|\/)packages\/react\/src\/components\/.*\.tsx$/.test(filename) &&
      !/\.(?:demo|test)\.tsx$/.test(filename);
    if (!isComponentFile) return {};
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const source = sourceCode.getText();
        const marker = "data-[starting-style]:";
        const markerIndex = source.indexOf(marker);
        if (markerIndex === -1) return;
        const missing = [];
        if (!source.includes("motion-reduce:transition-none")) {
          missing.push("motion-reduce:transition-none");
        }
        if (!source.includes("motion-reduce:data-[starting-style]:")) {
          missing.push("motion-reduce:data-[starting-style]:");
        }
        if (missing.length === 0) return;
        const loc = sourceCode.getLocFromIndex(markerIndex);
        const end = sourceCode.getLocFromIndex(markerIndex + marker.length);
        context.report({
          loc: { start: loc, end },
          messageId: "missing",
          data: { missing: missing.join(" and ") },
        });
      },
    };
  },
};
