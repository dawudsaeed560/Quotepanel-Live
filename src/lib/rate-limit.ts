export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * In-memory sliding-window limiter: at most `limit` hits per `key` in any
 * `windowMs` period. Used server-side to stop one visitor flooding a panel.
 */
export class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 5000,
  ) {}

  /** Counts one attempt for `key` and says whether it is allowed. */
  check(key: string, now: number = Date.now()): RateLimitResult {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((time) => time > cutoff);

    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      const oldest = recent[0] ?? now;
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000)),
      };
    }

    recent.push(now);
    this.hits.set(key, recent);

    if (this.hits.size > this.maxKeys) this.prune(now);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  /** Drops expired keys so the map cannot grow without bound. */
  prune(now: number = Date.now()): void {
    const cutoff = now - this.windowMs;
    for (const [key, times] of this.hits) {
      if ((times.at(-1) ?? 0) <= cutoff) this.hits.delete(key);
    }
    // Still too many live keys (e.g. a distributed flood): forget the oldest.
    if (this.hits.size > this.maxKeys) {
      const overflow = this.hits.size - this.maxKeys;
      let dropped = 0;
      for (const key of this.hits.keys()) {
        this.hits.delete(key);
        dropped += 1;
        if (dropped >= overflow) break;
      }
    }
  }
}

/** Best-effort visitor IP from proxy headers. */
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  for (const name of ["cf-connecting-ip", "x-real-ip", "x-vercel-forwarded-for"]) {
    const value = headers.get(name)?.trim();
    if (value) return value;
  }
  return "unknown";
}
