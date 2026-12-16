import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Field visit photos are resized in the browser to about 300 KB each before upload.
    serverActions: { bodySizeLimit: "4mb" },
  },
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
