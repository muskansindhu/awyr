import { NextResponse } from "next/server";
import { logger, serializeError } from "@/lib/logger";

export class AppError extends Error {
  statusCode: number;
  details?: Record<string, unknown>;

  constructor(message: string, statusCode = 500, details?: Record<string, unknown>) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function jsonError(error: unknown) {
  if (error instanceof AppError) {
    logger.warn("Request failed with application error", {
      statusCode: error.statusCode,
      message: error.message,
      details: error.details
    });

    return NextResponse.json(
      {
        error: error.message,
        details: error.details
      },
      { status: error.statusCode }
    );
  }

  logger.error("Unhandled request error", {
    error: serializeError(error)
  });

  return NextResponse.json({ error: "Internal server error." }, { status: 500 });
}
