import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { createHealthStatSchema } from "@/lib/schemas";
import { logger } from "@/lib/logger";
import { readJsonBody } from "@/lib/utils";
import { requireAuthenticatedSession } from "@/server/auth/session";
import { createHealthStatForUser, listHealthStatsForUser } from "@/server/services/health-service";

export async function GET(request: Request) {
  try {
    const session = await requireAuthenticatedSession(request);
    const entries = await listHealthStatsForUser(session.payload.sub);

    logger.debug("Health stats fetched", {
      userId: session.payload.sub,
      count: entries.length
    });

    return NextResponse.json({ entries });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuthenticatedSession(request);
    const input = await readJsonBody(request, createHealthStatSchema);
    const entry = await createHealthStatForUser(session.payload.sub, input);

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
