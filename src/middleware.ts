import { NextRequest, NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkApiRateLimit,
} from "@/lib/rateLimit";
import { buildCspHeader, generateCspNonce } from "@/lib/securityHeaders";

const CORS_ALLOW_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 1. API rate limiting for /api/v1/* and /api/mcp
  if (pathname.startsWith("/api/v1/") || pathname === "/api/mcp") {
    const decision = await checkApiRateLimit({
      pathname,
      method: request.method,
      headers: request.headers,
    });

    if (!decision) {
      return NextResponse.next();
    }

    const rateHeaders = buildRateLimitHeaders(decision);

    if (!decision.allowed) {
      if (pathname === "/api/mcp") {
        return NextResponse.json(
          {
            jsonrpc: "2.0",
            id: null,
            error: {
              code: -32029,
              message: `Rate limit exceeded (${decision.limit} requests/minute for '${decision.bucket}'). Retry after ${decision.retryAfterSeconds}s.`,
              data: {
                retry_after_seconds: decision.retryAfterSeconds,
                limit: decision.limit,
                bucket: decision.bucket,
              },
            },
          },
          {
            status: 429,
            headers: {
              ...CORS_ALLOW_HEADERS,
              ...rateHeaders,
              "Cache-Control": "no-store",
            },
          }
        );
      }

      return NextResponse.json(
        {
          ok: false,
          error: "RATE_LIMIT_EXCEEDED",
          message: `Rate limit exceeded (${decision.limit} requests/minute for '${decision.bucket}'). Retry after ${decision.retryAfterSeconds} seconds, or authenticate with a TaxHoss Platform API key for higher limits.`,
          retry_after_seconds: decision.retryAfterSeconds,
          limit: decision.limit,
          bucket: decision.bucket,
        },
        {
          status: 429,
          headers: {
            ...CORS_ALLOW_HEADERS,
            ...rateHeaders,
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const response = NextResponse.next();
    for (const [key, value] of Object.entries(rateHeaders)) {
      response.headers.set(key, value);
    }
    return response;
  }

  // 2. Per-request cryptographic nonce CSP for HTML pages (zero 'unsafe-inline' in script-src)
  const nonce = generateCspNonce();
  const cspHeader = buildCspHeader(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set("Content-Security-Policy", cspHeader);
  return response;
}

export const config = {
  matcher: [
    "/api/v1/:path*",
    "/api/mcp",
    "/((?!api|_next/static|_next/image|_vercel|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json|woff2?)$).*)",
  ],
};
