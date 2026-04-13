import { env } from "@/lib/env";

export const JWT_SECRET = env.JWT_SECRET;
export const ACCESS_TOKEN_EXPIRES_IN = "15m";
export const REFRESH_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30;
