import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, clearRateLimitStore } from "../src/lib/rate-limit";

describe("Sliding-window rate limiter", () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  it("allows requests within limit and blocks once exceeded", () => {
    const key = "login:127.0.0.1";
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    const third = checkRateLimit(key, 3, 60_000);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const fourth = checkRateLimit(key, 3, 60_000);
    expect(fourth.allowed).toBe(false);
  });
});
