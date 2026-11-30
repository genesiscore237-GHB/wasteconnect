import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    const scriptSrc =
      process.env.NODE_ENV === "development"
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'";
    const csp = [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=(self)",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
  // Modules natifs / drivers : ne pas bundler côté serveur.
  serverExternalPackages: [
    "@node-rs/argon2",
    "@node-rs/argon2-win32-x64-msvc",
    "@node-rs/argon2-win32-arm64-msvc",
    "@node-rs/argon2-linux-x64-gnu",
    "@node-rs/argon2-linux-x64-musl",
    "@node-rs/argon2-linux-arm64-gnu",
    "@node-rs/argon2-linux-arm64-musl",
    "postgres",
  ],
  webpack: (config, { isServer }) => {
    if (isServer) {
      const existing = Array.isArray(config.externals)
        ? config.externals
        : config.externals
          ? [config.externals]
          : [];
      config.externals = [...existing, "@node-rs/argon2", "postgres"];
    }
    return config;
  },
  transpilePackages: [
    "@wasteconnect/auth",
    "@wasteconnect/contracts",
    "@wasteconnect/db",
    "@wasteconnect/domain",
    "@wasteconnect/genesis-connector",
    "@wasteconnect/rbac",
    "@wasteconnect/ui",
  ],
};

export default nextConfig;
