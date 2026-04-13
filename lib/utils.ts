import type { Sex, User } from "@prisma/client";
import { z } from "zod";
import { AppError } from "@/lib/http";

export async function readJsonBody<TSchema extends z.ZodTypeAny>(request: Request, schema: TSchema): Promise<z.infer<TSchema>> {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    throw new AppError("Invalid JSON body.", 400);
  }

  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new AppError(result.error.issues[0]?.message ?? "Invalid request body.", 400, {
      issues: result.error.flatten()
    });
  }

  return result.data;
}

export function getBearerTokenFromRequest(request: Request): string | null {
  const authorizationHeader = request.headers.get("authorization");

  if (!authorizationHeader?.startsWith("Bearer ")) {
    return null;
  }

  return authorizationHeader.slice("Bearer ".length).trim();
}

export function toPublicUser(user: Pick<User, "id" | "email" | "name" | "sex" | "age" | "height" | "weight" | "createdAt" | "updatedAt">) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    sex: toPublicSex(user.sex),
    age: user.age,
    height: user.height,
    weight: user.weight,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export function toPrismaSex(value: "male" | "female"): Sex {
  return value === "female" ? "FEMALE" : "MALE";
}

function toPublicSex(value: Sex): "male" | "female" {
  return value === "FEMALE" ? "female" : "male";
}
