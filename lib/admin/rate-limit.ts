import "server-only";

/**
 * Small in-process limiter for admin sign-in attempts.
 *
 * Supabase Auth already rate-limits its own token endpoints. This limiter is a
 * second layer that stops a single browser/IP from hammering the login form.
 * It is intentionally per-instance: on multi-instance hosting each instance
 * keeps its own counter, so it is a speed bump rather than a global quota.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_ENTRIES = 5000;

type AttemptRecord = {
  failures: number;
  resetAt: number;
};

const attempts = new Map<string, AttemptRecord>();

function pruneExpired(now: number) {
  for (const [key, record] of attempts) {
    if (record.resetAt <= now) {
      attempts.delete(key);
    }
  }
}

export type LoginRateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

/**
 * Return whether another attempt is allowed for this key.
 *
 * The key should combine the client address and the submitted email so one
 * account cannot be brute-forced from a single address.
 */
export function checkLoginRateLimit(key: string): LoginRateLimitResult {
  const now = Date.now();

  if (attempts.size > MAX_ENTRIES) {
    pruneExpired(now);
  }

  const record = attempts.get(key);

  if (!record) {
    return { allowed: true };
  }

  if (record.resetAt <= now) {
    attempts.delete(key);
    return { allowed: true };
  }

  if (record.failures >= MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((record.resetAt - now) / 1000),
      ),
    };
  }

  return { allowed: true };
}

/** Record one failed attempt, starting a new window when necessary. */
export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const record = attempts.get(key);

  if (!record || record.resetAt <= now) {
    attempts.set(key, { failures: 1, resetAt: now + WINDOW_MS });
    return;
  }

  record.failures += 1;
}

/** Clear the counter after a successful sign-in. */
export function clearLoginRateLimit(key: string): void {
  attempts.delete(key);
}

export const LOGIN_RATE_LIMIT = {
  windowMs: WINDOW_MS,
  maxFailures: MAX_FAILURES,
} as const;
