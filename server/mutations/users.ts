import type { Prisma, User } from "@prisma/client";
import { prisma } from "@/server/db/client";

export async function createUser(data: Prisma.UserCreateInput): Promise<User> {
  return prisma.user.create({ data });
}
