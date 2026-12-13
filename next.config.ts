import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // CoinGecko bills per call, so nothing here polls: a cache entry is only
  // refetched when someone requests it after `revalidate` seconds (served stale
  // meanwhile), or blocks on a fresh fetch after `expire` seconds of no traffic.
  cacheLife: {
    // One pool's stats, trades and holders: ~3-4 API calls per refresh.
    pool: { stale: 60, revalidate: 5 * 60, expire: 30 * 60 },
    // Trending / new pool lists: 1 call per refresh.
    feed: { stale: 5 * 60, revalidate: 15 * 60, expire: 60 * 60 },
  },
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
