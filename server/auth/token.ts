import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { ACCESS_TOKEN_EXPIRES_IN, JWT_SECRET, REFRESH_TOKEN_TTL_MS } from "@/server/auth/config";

export type AccessTokenPayload = {
  sub: string;
  email: string;
  exp?: number;
  iat?: number;
};

export async function createAccessToken(input: { sub: string; email: string }): Promise<string> {
  return new SignJWT({
    email: input.email
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(input.sub)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRES_IN)
    .sign(getJwtSecret());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const email = payload.email;

    if (typeof payload.sub !== "string" || typeof email !== "string") {
      return null;
    }

    return {
      sub: payload.sub,
      email,
      exp: payload.exp,
      iat: payload.iat
    };
  } catch {
    return null;
  }
}

export function createRefreshToken() {
  const value = randomBytes(48).toString("base64url");
  const tokenHash = hashRefreshToken(value);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  return {
    value,
    tokenHash,
    expiresAt
  };
}

export function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getJwtSecret() {
  return new TextEncoder().encode(JWT_SECRET);
}
