import { AppError } from "@/lib/http";
import { getBearerTokenFromRequest } from "@/lib/utils";
import { verifyAccessToken } from "@/server/auth/token";

export async function requireAuthenticatedSession(request: Request) {
  const token = getBearerTokenFromRequest(request);

  if (!token) {
    throw new AppError("Authentication required.", 401);
  }

  const payload = await verifyAccessToken(token);

  if (!payload) {
    throw new AppError("Invalid or expired session.", 401);
  }

  return {
    token,
    payload
  };
}
