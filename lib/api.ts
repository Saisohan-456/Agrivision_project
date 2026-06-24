import { NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { rateLimit, rateLimitedResponse } from "@/lib/rate-limit";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function parseJson<T extends z.ZodTypeAny>(request: Request, schema: T): Promise<z.infer<T>> {
  const body = await request.json().catch(() => {
    throw new ApiError("Invalid JSON body", 400);
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(parsed.error.errors.map((error) => error.message).join(", "), 422);
  }

  return parsed.data;
}

export async function apiHandler<T>(
  request: Request,
  handler: () => Promise<T>,
  options: { limit?: number; windowMs?: number } = {}
) {
  const limited = rateLimit(request, options.limit, options.windowMs);
  if (!limited.ok) {
    return rateLimitedResponse(limited.resetAt);
  }

  try {
    const data = await handler();
    return NextResponse.json({ data });
  } catch (error) {
    if (error instanceof ApiError) {
      logger.warn({ error: error.message, status: error.status }, "api_error");
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    logger.error({ error }, "unhandled_api_error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export function requireFile(formData: FormData, fieldName = "image") {
  const value = formData.get(fieldName);
  if (!(value instanceof File)) {
    throw new ApiError(`Missing ${fieldName} file`, 422);
  }

  if (!value.type.startsWith("image/")) {
    throw new ApiError("Only image uploads are supported", 422);
  }

  if (value.size > 5 * 1024 * 1024) {
    throw new ApiError("Image must be smaller than 5MB", 422);
  }

  return value;
}
