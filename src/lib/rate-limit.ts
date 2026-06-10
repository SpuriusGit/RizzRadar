import "server-only";

// Reusable fixed-window rate limiter.
//
// TODO: Replace the in-memory store with Redis (e.g. @upstash/ratelimit)
// before scaling beyond a single server instance — this store resets on
// every deploy/restart and is not shared between instances.

interface RateLimiterOptions {
  /** Window length in milliseconds. */
  windowMs: number;
  /** Max requests allowed per key per window. */
  max: number;
}

export interface RateLimiter {
  check(key: string): { allowed: boolean; remaining: number };
}

export function createRateLimiter({ windowMs, max }: RateLimiterOptions): RateLimiter {
  const hits = new Map<string, { count: number; windowStart: number }>();

  return {
    check(key: string) {
      const now = Date.now();
      const entry = hits.get(key);

      if (!entry || now - entry.windowStart > windowMs) {
        hits.set(key, { count: 1, windowStart: now });
        return { allowed: true, remaining: max - 1 };
      }

      entry.count += 1;
      return {
        allowed: entry.count <= max,
        remaining: Math.max(0, max - entry.count),
      };
    },
  };
}

// Shared limiters for the AI endpoints (10 requests/minute per user).
export const extractLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });
export const analyzeLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });
