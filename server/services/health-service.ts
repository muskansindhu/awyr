import type { CreateHealthStatInput } from "@/lib/schemas";
import { AppError } from "@/lib/http";
import { logger } from "@/lib/logger";
import { createHealthStat } from "@/server/mutations/health-stats";
import { listHealthStatsByUserId } from "@/server/queries/health-stats";
import { getUserById } from "@/server/queries/users";

export async function createHealthStatForUser(userId: string, input: CreateHealthStatInput) {
  const user = await getUserById(userId);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (user.sex === "FEMALE" && typeof input.menstruation !== "boolean") {
    throw new AppError("menstruation is required for female users.", 400);
  }

  const entry = await createHealthStat({
    userId,
    steps: input.steps,
    energy: input.energy,
    menstruation: user.sex === "FEMALE" ? input.menstruation : null,
    distance: input.distance,
    capturedAt: input.capturedAt ? new Date(input.capturedAt) : new Date(),
    source: "apple-shortcuts"
  });

  logger.info("Health stat captured", {
    userId,
    healthStatId: entry.id,
    source: entry.source
  });

  return entry;
}

export async function listHealthStatsForUser(userId: string) {
  return listHealthStatsByUserId(userId);
}
