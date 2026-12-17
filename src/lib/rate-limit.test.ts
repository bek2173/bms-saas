import { describe, expect, it } from "vitest";
import { checkRateLimit, pruneRateLimits } from "./rate-limit";

const opts = { limit: 3, windowMs: 60_000 };

describe("rate limiter", () => {
  it("allows requests under the limit", () => {
    expect(checkRateLimit("k", opts, 0).ok).toBe(true);
    expect(checkRateLimit("k", opts, 1).ok).toBe(true);
    expect(checkRateLimit("k", opts, 2).ok).toBe(true);
  });

  it("blocks once the limit is exceeded and reports retry time", () => {
    checkRateLimit("k", opts, 0);
    checkRateLimit("k", opts, 1);
    checkRateLimit("k", opts, 2);
    const blocked = checkRateLimit("k", opts, 3);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);
    // Still blocked later in the same window
    expect(checkRateLimit("k", opts, 59_999).ok).toBe(false);
  });

  it("resets after the window elapses", () => {
    checkRateLimit("k", opts, 0);
    checkRateLimit("k", opts, 1);
    checkRateLimit("k", opts, 2);
    expect(checkRateLimit("k", opts, 3).ok).toBe(false);
    expect(checkRateLimit("k", opts, 60_001).ok).toBe(true);
  });

  it("keeps keys independent", () => {
    checkRateLimit("a", opts, 0);
    checkRateLimit("a", opts, 1);
    checkRateLimit("a", opts, 2);
    expect(checkRateLimit("a", opts, 3).ok).toBe(false);
    expect(checkRateLimit("b", opts, 3).ok).toBe(true);
  });

  it("prunes expired buckets", () => {
    checkRateLimit("k", opts, 0);
    pruneRateLimits(200_000);
    expect(checkRateLimit("k", opts, 200_001).ok).toBe(true);
  });
});
