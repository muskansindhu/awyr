import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { createUserSchema } from "@/lib/schemas";
import { readJsonBody } from "@/lib/utils";
import { registerUser } from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    const input = await readJsonBody(request, createUserSchema);
    const result = await registerUser(input);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
