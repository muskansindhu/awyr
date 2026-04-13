import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { getBearerTokenFromRequest } from "@/lib/utils";

export async function middleware(request: NextRequest) {
  const token = getBearerTokenFromRequest(request);

  if (!token) {
    return handleUnauthorized(request);
  }

  logger.debug("Authorized API request", {
    path: request.nextUrl.pathname
  });

  return NextResponse.next();
}

function handleUnauthorized(request: NextRequest) {
  logger.warn("Unauthorized API request", {
    path: request.nextUrl.pathname
  });

  return NextResponse.json({ error: "Authentication required." }, { status: 401 });
}

export const config = {
  matcher: ["/api/health-stats/:path*"]
};
