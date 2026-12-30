import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Development only: Next.js 16 blocks dev-server requests from hostnames that
  // are not listed here, which stops buttons and menus working on tunnel URLs.
  allowedDevOrigins: [
    "*.trycloudflare.com",
    "*.devtunnels.ms",
    "*.loca.lt",
    "*.ngrok-free.app",
    "*.ngrok.io",
  ],
  // Shared workspace packages are TypeScript source, so Next.js compiles them.
  transpilePackages: ["@lap/core", "@lap/db", "@lap/server", "@lap/ui"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
