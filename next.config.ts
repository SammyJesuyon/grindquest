import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image; Vercel ignores this.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // The game is local-first: screens render on the client after the save loads,
  // so only validate segments that explicitly opt in to instant navigation.
  experimental: {
    instantInsights: { validationLevel: "manual-warning" },
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
