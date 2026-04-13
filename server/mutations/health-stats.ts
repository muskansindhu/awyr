import type { HealthStat, Prisma } from "@prisma/client";
import { prisma } from "@/server/db/client";

export async function createHealthStat(data: Prisma.HealthStatUncheckedCreateInput): Promise<HealthStat> {
  return prisma.healthStat.create({ data });
}
