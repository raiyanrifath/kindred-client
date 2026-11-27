import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use the classic rendering model: pages that read cookies/headers or call
  // connection() render on every request, everything else is prerendered.
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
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
