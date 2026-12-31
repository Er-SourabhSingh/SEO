import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  // The development badge covers the usage meter in the mobile menu.
  devIndicators: false,
  // `npm run build:standalone` emits a minimal server without the full node_modules folder.
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default config;
