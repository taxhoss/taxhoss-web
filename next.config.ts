import type { NextConfig } from "next";
import {
  GLOBAL_SECURITY_HEADERS,
  SENSITIVE_TOKEN_ROUTE_HEADERS,
} from "./src/lib/securityHeaders";

const DISCOVERY_LINK_HEADER = [
  '<https://www.taxhoss.com/llms.txt>; rel="llms-txt"; type="text/plain"',
  '<https://www.taxhoss.com/llms-full.txt>; rel="llms-full-txt"; type="text/plain"',
  '<https://www.taxhoss.com/openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '<https://www.taxhoss.com/.well-known/mcp.json>; rel="describedby"; type="application/json"',
].join(", ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/ai/extensions",
        destination: "/information-hub/extensions",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/mcp",
        has: [{ type: "host", value: "mcp.taxhoss.com" }],
        destination: "/api/mcp",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: GLOBAL_SECURITY_HEADERS,
      },
      {
        source: "/7004/:token+",
        headers: SENSITIVE_TOKEN_ROUTE_HEADERS,
      },
      {
        source: "/4868/:token+",
        headers: SENSITIVE_TOKEN_ROUTE_HEADERS,
      },
      {
        source: "/((?!_next/static|_next/image|favicon.ico|api/).*)",
        headers: [{ key: "Link", value: DISCOVERY_LINK_HEADER }],
      },
      {
        source: "/llms.txt",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/llms-full.txt",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/openapi.json",
        headers: [
          { key: "Content-Type", value: "application/json; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/mcp-spec.json",
        headers: [
          { key: "Content-Type", value: "application/json; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/.well-known/mcp.json",
        headers: [
          { key: "Content-Type", value: "application/json; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
