import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/bdesign",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@bignosecss/bdesign-react", "@bignosecss/bdesign"],
};

export default nextConfig;
