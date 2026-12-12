const hits = new Map<string, { count: number; reset: number }>();

/** Tiny in-memory limiter (per server instance). Enough to blunt accidental hammering. */
export function rateLimit(ip: string, limit = 40, windowMs = 60_000) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  return entry.count <= limit;
}
