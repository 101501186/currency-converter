import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turns on "use cache", which we use to save the exchange rates for a while
  cacheComponents: true,
};

export default nextConfig;
