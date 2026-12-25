import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@pterosaurscannotfly/bdesign-react", "@pterosaurscannotfly/bdesign"],
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
