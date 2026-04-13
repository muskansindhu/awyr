const { PrismaClient } = require("@prisma/client");

const DEFAULT_REFRESH_TOKEN_RETENTION_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function resolveRetentionDays(value) {
  if (value === undefined || value === null || value === "") {
    return DEFAULT_REFRESH_TOKEN_RETENTION_DAYS;
  }

  const parsed = Number.parseInt(String(value), 10);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error("retentionDays must be a positive integer.");
  }

  return parsed;
}

function getRefreshTokenCleanupWhere({ retentionDays, now = new Date() }) {
  const cutoff = new Date(now.getTime() - retentionDays * MS_PER_DAY);

  return {
    OR: [
      {
        revokedAt: {
          not: null,
          lt: cutoff
        }
      },
      {
        revokedAt: null,
        expiresAt: {
          lt: cutoff
        }
      }
    ]
  };
}

async function cleanupRefreshTokens({ prisma, retentionDays = DEFAULT_REFRESH_TOKEN_RETENTION_DAYS, now = new Date() }) {
  const where = getRefreshTokenCleanupWhere({ retentionDays, now });
  const result = await prisma.refreshToken.deleteMany({ where });
  const cutoff = where.OR[0].revokedAt.lt;

  return {
    deletedCount: result.count,
    retentionDays,
    cutoff
  };
}

async function main() {
  const retentionDays = resolveRetentionDays(process.argv[2]);
  const prisma = new PrismaClient();

  try {
    const result = await cleanupRefreshTokens({ prisma, retentionDays });

    console.log(
      JSON.stringify({
        message: "Refresh token cleanup completed.",
        deletedCount: result.deletedCount,
        retentionDays: result.retentionDays,
        cutoff: result.cutoff.toISOString()
      })
    );
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(
      JSON.stringify({
        message: "Refresh token cleanup failed.",
        error: message
      })
    );
    process.exitCode = 1;
  });
}

module.exports = {
  DEFAULT_REFRESH_TOKEN_RETENTION_DAYS,
  cleanupRefreshTokens,
  getRefreshTokenCleanupWhere,
  main,
  resolveRetentionDays
};
