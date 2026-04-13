import type { Prisma, RefreshToken } from "@prisma/client";
import { prisma } from "@/server/db/client";

export async function createRefreshTokenRecord(data: Prisma.RefreshTokenUncheckedCreateInput): Promise<RefreshToken> {
  return prisma.refreshToken.create({
    data
  });
}

export async function revokeRefreshTokenByHash(tokenHash: string) {
  return prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null
    },
    data: {
      revokedAt: new Date()
    }
  });
}

export async function revokeActiveRefreshTokensByUserId(userId: string) {
  return prisma.refreshToken.updateMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: {
        gt: new Date()
      }
    },
    data: {
      revokedAt: new Date()
    }
  });
}
