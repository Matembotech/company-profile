import type { NextConfig } from "next";

/**
 * Admin pages and admin APIs are private. These headers are a defense-in-depth
 * layer on top of the session and allowlist checks in `proxy.ts`.
 */
const ADMIN_SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/devicons/devicon/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: ADMIN_SECURITY_HEADERS,
      },
      {
        source: "/api/admin/:path*",
        headers: ADMIN_SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
