import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { loginSchema } from "@/lib/schemas";
import { readJsonBody } from "@/lib/utils";
import { loginUser } from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    const input = await readJsonBody(request, loginSchema);
    const result = await loginUser(input);

    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
