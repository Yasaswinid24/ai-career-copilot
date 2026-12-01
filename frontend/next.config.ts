import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";

/**
 * Production: static export (`next build` -> ./out). FastAPI serves ./out at "/",
 * so the browser talks to /api and /auth on the same origin and the session
 * cookie keeps working. No second service to deploy.
 *
 * Development: `next dev` proxies /api and /auth to the FastAPI server, so the
 * same relative URLs work on localhost:3000.
 */
const config: NextConfig = {
  output: dev ? undefined : "export",
  trailingSlash: !dev,
  skipTrailingSlashRedirect: true,
  images: { unoptimized: true },
  // Only defined in dev: `next build` for export warns about any rewrites().
  ...(dev && {
    async rewrites() {
      return [
        { source: "/api/:path*", destination: `${BACKEND}/api/:path*` },
        { source: "/auth/:path*", destination: `${BACKEND}/auth/:path*` },
      ];
    },
  }),
};

export default config;
