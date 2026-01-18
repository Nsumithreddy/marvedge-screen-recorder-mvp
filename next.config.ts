import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Allow external WASM files and configure for client-side only
  experimental: {
    serverComponentsExternalPackages: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
  },
  // Configure for Turbopack
  transpilePackages: [],
};

export default nextConfig;
