import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    // don't block production builds with lint warnings/errors
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
