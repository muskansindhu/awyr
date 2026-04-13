import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { refreshTokenSchema } from "@/lib/schemas";
import { readJsonBody } from "@/lib/utils";
import { refreshUserSession } from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    const input = await readJsonBody(request, refreshTokenSchema);
    const result = await refreshUserSession(input);

    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
