import type { CreateUserInput, LoginInput, RefreshTokenInput } from "@/lib/schemas";
import { AppError } from "@/lib/http";
import { logger } from "@/lib/logger";
import { toPrismaSex, toPublicUser } from "@/lib/utils";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createAccessToken, createRefreshToken, hashRefreshToken } from "@/server/auth/token";
import {
  createRefreshTokenRecord,
  revokeActiveRefreshTokensByUserId,
  revokeRefreshTokenByHash
} from "@/server/mutations/refresh-tokens";
import { createUser } from "@/server/mutations/users";
import { getActiveRefreshTokenByHash } from "@/server/queries/refresh-tokens";
import { getUserByEmail } from "@/server/queries/users";

export async function registerUser(input: CreateUserInput) {
  const existingUser = await getUserByEmail(input.email);

  if (existingUser) {
    throw new AppError("A user with that email already exists.", 409);
  }

  const user = await createUser({
    email: input.email,
    name: input.name ?? null,
    sex: toPrismaSex(input.sex),
    age: input.age,
    height: input.height,
    weight: input.weight,
    passwordHash: hashPassword(input.password)
  });

  const session = await createSessionForUser({
    id: user.id,
    email: user.email
  });

  logger.info("User registered", {
    userId: user.id,
    email: user.email
  });

  return {
    user: toPublicUser(user),
    ...session
  };
}

export async function loginUser(input: LoginInput) {
  const user = await getUserByEmail(input.email);

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new AppError("Invalid email or password.", 401);
  }

  const session = await createSessionForUser({
    id: user.id,
    email: user.email
  });

  logger.info("User logged in", {
    userId: user.id,
    email: user.email
  });

  return {
    user: toPublicUser(user),
    ...session
  };
}

export async function refreshUserSession(input: RefreshTokenInput) {
  const tokenHash = hashRefreshToken(input.refreshToken);
  const storedToken = await getActiveRefreshTokenByHash(tokenHash);

  if (!storedToken) {
    throw new AppError("Invalid or expired refresh token.", 401);
  }

  await revokeRefreshTokenByHash(tokenHash);

  const session = await createSessionForUser({
    id: storedToken.user.id,
    email: storedToken.user.email
  });

  logger.info("User session refreshed", {
    userId: storedToken.user.id
  });

  return {
    user: toPublicUser(storedToken.user),
    ...session
  };
}

export async function logoutUser(input: RefreshTokenInput) {
  const tokenHash = hashRefreshToken(input.refreshToken);
  const storedToken = await getActiveRefreshTokenByHash(tokenHash);

  if (!storedToken) {
    throw new AppError("Invalid or expired refresh token.", 401);
  }

  await revokeRefreshTokenByHash(tokenHash);

  logger.info("User logged out", {
    userId: storedToken.userId
  });

  return {
    success: true
  };
}

async function createSessionForUser(input: { id: string; email: string }) {
  await revokeActiveRefreshTokensByUserId(input.id);

  const accessToken = await createAccessToken({
    sub: input.id,
    email: input.email
  });
  const refreshToken = createRefreshToken();

  await createRefreshTokenRecord({
    userId: input.id,
    tokenHash: refreshToken.tokenHash,
    expiresAt: refreshToken.expiresAt
  });

  return {
    accessToken,
    refreshToken: refreshToken.value
  };
}
