import { NextRequest, NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkApiRateLimit,
} from "@/lib/rateLimit";

const CORS_ALLOW_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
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

export const config = {
  matcher: ["/api/v1/:path*", "/api/mcp"],
};
