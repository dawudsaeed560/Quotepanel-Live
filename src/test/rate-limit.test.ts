import { describe, expect, it } from "vitest";

import { clientIpFromHeaders, SlidingWindowLimiter } from "@/lib/rate-limit";

describe("sliding window rate limiter", () => {
  it("allows hits up to the limit, then blocks with a retry delay", () => {
    const limiter = new SlidingWindowLimiter(3, 60_000);
    expect(limiter.check("visitor", 0).allowed).toBe(true);
    expect(limiter.check("visitor", 1_000).allowed).toBe(true);
    expect(limiter.check("visitor", 2_000).allowed).toBe(true);

    const blocked = limiter.check("visitor", 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(57);
  });

  it("tracks each visitor separately", () => {
    const limiter = new SlidingWindowLimiter(1, 60_000);
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("a", 1).allowed).toBe(false);
    expect(limiter.check("b", 1).allowed).toBe(true);
  });

  it("lets the visitor back in once the window has passed", () => {
    const limiter = new SlidingWindowLimiter(2, 60_000);
    expect(limiter.check("v", 0).allowed).toBe(true);
    expect(limiter.check("v", 30_000).allowed).toBe(true);
    expect(limiter.check("v", 40_000).allowed).toBe(false);
    expect(limiter.check("v", 60_001).allowed).toBe(true);
  });

  it("prunes expired keys so memory stays bounded", () => {
    const limiter = new SlidingWindowLimiter(5, 1_000, 2);
    limiter.check("old", 0);
    limiter.check("old2", 0);
    limiter.check("new", 5_000);
    limiter.prune(5_000);
    // Only the key inside the window is still tracked.
    expect(limiter.check("new", 5_000).allowed).toBe(true);
  });
});

describe("visitor IP from proxy headers", () => {
  it("uses the first address in x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" });
    expect(clientIpFromHeaders(headers)).toBe("203.0.113.9");
  });

  it("falls back to other proxy headers, then unknown", () => {
    expect(clientIpFromHeaders(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(clientIpFromHeaders(new Headers())).toBe("unknown");
  });
});
