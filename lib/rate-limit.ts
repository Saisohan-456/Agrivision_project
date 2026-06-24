import { NextResponse } from "next/server";

const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(request: Request, limit = 80, windowMs = 60_000) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const key = `${ip}:${new URL(request.url).pathname}`;
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, resetAt: bucket.resetAt };
  }

  return { ok: true, remaining: limit - bucket.count };
}

export function rateLimitedResponse(resetAt?: number) {
  return NextResponse.json(
    {
      error: "Too many requests",
      resetAt: resetAt ? new Date(resetAt).toISOString() : null
    },
    { status: 429 }
  );
}
