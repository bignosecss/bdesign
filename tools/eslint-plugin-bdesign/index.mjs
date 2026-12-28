import noPrimitiveUtility from "./rules/no-primitive-utility.mjs";
import noRawTypography from "./rules/no-raw-typography.mjs";
import roundedMotion from "./rules/reduced-motion.mjs";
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
    "no-primitive-utility": noPrimitiveUtility,
    "no-raw-typography": noRawTypography,
    "transition-property": transitionProperty,
    "reduced-motion": roundedMotion,
  },
};
