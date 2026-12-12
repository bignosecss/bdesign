import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  tsconfig: "tsconfig.json",
  external: ["react", "react-dom", "@bignosecss/bdesign", "@base-ui-components/react"],
  banner: { js: '"use client";' },
});
