import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static Site Generation: semua halaman menjadi HTML statis saat build.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Matikan pembuatan otomatis berkas instruksi agen (AGENTS.md) oleh Next.js
  agentRules: false,
  experimental: { agentUpgrade: false, agentFeedback: false },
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
