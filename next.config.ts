import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Sicherheitsheader für alle Antworten.
 * - Keine externen Quellen (keine CDNs, keine Tracker): default-src 'self'.
 * - 'unsafe-inline' für Skripte ist nötig, weil Next.js Inline-Bootstrap-Skripte nutzt.
 *   Eine nonce-basierte CSP ist als Härtung dokumentiert (PRIVACY_AND_SECURITY.md).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Eigenes Build-Verzeichnis für parallele Testserver (z. B. E2E neben dem Entwicklungsserver)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  // Keine Telemetrie-relevanten Bilder von Fremdservern
  images: { unoptimized: true },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
