import aiPatternStreaming from "./rules/ai-pattern-streaming.mjs";
import composerLane from "./rules/composer-lane.mjs";
import controlShape from "./rules/control-shape.mjs";
import demoPreviewSlot from "./rules/demo-preview-slot.mjs";
import noLegacyNamespaceApi from "./rules/no-legacy-namespace-api.mjs";
import noPrimitiveUtility from "./rules/no-primitive-utility.mjs";
import noRawColor from "./rules/no-raw-color.mjs";
import noRawTypography from "./rules/no-raw-typography.mjs";
import noStyleProps from "./rules/no-style-props.mjs";
import reducedMotion from "./rules/reduced-motion.mjs";
import transitionProperty from "./rules/transition-property.mjs";

/**
 * Repo-local ESLint plugin for bdesign's per-file TS/TSX source rules.
 * Flat-config compatible: import the default export and register it as a plugin.
 */
export default {
  meta: {
    name: "eslint-plugin-bdesign",
    version: "0.0.0",
  },
  rules: {
    "ai-pattern-streaming": aiPatternStreaming,
    "composer-lane": composerLane,
    "control-shape": controlShape,
    "demo-preview-slot": demoPreviewSlot,
    "no-legacy-namespace-api": noLegacyNamespaceApi,
    "no-primitive-utility": noPrimitiveUtility,
    "no-raw-color": noRawColor,
    "no-raw-typography": noRawTypography,
    "no-style-props": noStyleProps,
    "reduced-motion": reducedMotion,
    "transition-property": transitionProperty,
  },
};
