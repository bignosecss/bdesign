import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["bdesign-react", "bdesign-tokens"],
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
