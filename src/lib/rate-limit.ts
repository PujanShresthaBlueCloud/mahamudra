// A minimal in-memory rate limiter, good enough for a single-instance
// deployment or as a first line of defense in front of the DB.
//
// IMPORTANT: this state resets on every server restart and is NOT shared
// across instances/regions. If you deploy on Vercel (multiple serverless
// instances) or run more than one server process, replace this with
// @upstash/ratelimit backed by Upstash Redis — same call signature, so
// the route handlers using `checkRateLimit()` won't need to change.
const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 60; // per key, per window — generous for an admin UI, tight for a script

export function checkRateLimit(
  key: string,
  opts: { max?: number; windowMs?: number } = {}
): { allowed: boolean; remaining: number } {
  const max = opts.max ?? MAX_REQUESTS;
  const windowMs = opts.windowMs ?? WINDOW_MS;
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1 };
  }

  if (bucket.count >= max) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: max - bucket.count };
}

// Public, unauthenticated endpoints (contact/registration forms) have no
// userId to key on, so fall back to the caller's IP. Vercel/most proxies
// set x-forwarded-for; this is a best-effort identifier, not a secure one.
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
