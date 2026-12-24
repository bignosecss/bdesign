import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  tsconfig: "tsconfig.json",
  external: ["react", "react-dom", "@pterosaurscannotfly/bdesign", "@base-ui/react"],
  banner: { js: '"use client";' },
});
