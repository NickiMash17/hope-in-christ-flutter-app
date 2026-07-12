// Tests for the AsyncStorage-based sliding-window rate limiter.

// Mock AsyncStorage with a simple in-memory store before importing the module.
const store: Record<string, string> = {};

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => store[key] ?? null),
    setItem: jest.fn(async (key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn(async (key: string) => { delete store[key]; }),
    clear: jest.fn(async () => { Object.keys(store).forEach((k) => delete store[k]); }),
  },
}));

import { checkRateLimit } from "@/lib/rateLimiter";

beforeEach(() => {
  // Clear in-memory store between tests for isolation.
  Object.keys(store).forEach((k) => delete store[k]);
});

describe("checkRateLimit", () => {
  it("allows the first attempt", async () => {
    const result = await checkRateLimit("test_action", 60_000, 3);
    expect(result.allowed).toBe(true);
    expect(result.retryAfterMs).toBe(0);
  });

  it("allows up to maxAttempts within the window", async () => {
    for (let i = 0; i < 3; i++) {
      const result = await checkRateLimit("test_multi", 60_000, 3);
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks once maxAttempts is exceeded", async () => {
    for (let i = 0; i < 3; i++) {
      await checkRateLimit("test_block", 60_000, 3);
    }
    const result = await checkRateLimit("test_block", 60_000, 3);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
    expect(result.retryAfterMs).toBeLessThanOrEqual(60_000);
  });

  it("uses separate counters for different keys", async () => {
    for (let i = 0; i < 3; i++) {
      await checkRateLimit("key_a", 60_000, 3);
    }
    const resultA = await checkRateLimit("key_a", 60_000, 3);
    const resultB = await checkRateLimit("key_b", 60_000, 3);
    expect(resultA.allowed).toBe(false);
    expect(resultB.allowed).toBe(true);
  });

  it("ignores timestamps outside the window", async () => {
    // 3 timestamps from 2 minutes ago — outside the 60s window
    const twoMinsAgo = Date.now() - 120_000;
    store["rl_test_expire"] = JSON.stringify([twoMinsAgo, twoMinsAgo, twoMinsAgo]);

    const result = await checkRateLimit("test_expire", 60_000, 3);
    expect(result.allowed).toBe(true);
  });

  it("retryAfterMs is positive and within window when blocked", async () => {
    for (let i = 0; i < 2; i++) {
      await checkRateLimit("test_retry", 60_000, 2);
    }
    const { allowed, retryAfterMs } = await checkRateLimit("test_retry", 60_000, 2);
    expect(allowed).toBe(false);
    expect(retryAfterMs).toBeGreaterThan(0);
    expect(retryAfterMs).toBeLessThanOrEqual(60_000);
  });
});
