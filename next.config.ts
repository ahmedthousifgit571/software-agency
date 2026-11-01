import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home directory holds a stray package-lock.json, so pin the root here.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
