import { describe, expect, it, vi } from "vitest";

async function loadCleanupModule() {
  const imported = await import("../scripts/cleanup-refresh-tokens.cjs");
  return imported.default ?? imported;
}

describe("refresh token cleanup script", () => {
  it("uses the default retention window when no argument is provided", async () => {
    const cleanupModule = await loadCleanupModule();

    expect(cleanupModule.resolveRetentionDays(undefined)).toBe(30);
  });

  it("rejects invalid retention windows", async () => {
    const cleanupModule = await loadCleanupModule();

    expect(() => cleanupModule.resolveRetentionDays("0")).toThrow("retentionDays must be a positive integer.");
    expect(() => cleanupModule.resolveRetentionDays("abc")).toThrow("retentionDays must be a positive integer.");
  });

  it("deletes only stale refresh tokens", async () => {
    const cleanupModule = await loadCleanupModule();
    const deleteMany = vi.fn().mockResolvedValue({ count: 4 });
    const now = new Date("2026-04-14T00:00:00.000Z");

    const result = await cleanupModule.cleanupRefreshTokens({
      prisma: {
        refreshToken: {
          deleteMany
        }
      },
      retentionDays: 30,
      now
    });

    const cutoff = new Date("2026-03-15T00:00:00.000Z");

    expect(deleteMany).toHaveBeenCalledWith({
      where: {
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
      }
    });
    expect(result).toEqual({
      deletedCount: 4,
      retentionDays: 30,
      cutoff
    });
  });
});
