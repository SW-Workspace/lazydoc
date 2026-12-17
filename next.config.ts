import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Spawns workers and loads WASM from disk, so it can't be bundled
  serverExternalPackages: ["repomix"],
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
