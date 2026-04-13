import { prisma } from "@/server/db/client";

export async function listHealthStatsByUserId(userId: string) {
  return prisma.healthStat.findMany({
    where: {
      userId
    },
    orderBy: {
      capturedAt: "desc"
    }
  });
}
