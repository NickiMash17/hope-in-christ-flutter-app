import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY_PREFIX = "rl_";

/**
 * Check whether an action is allowed under a sliding-window rate limit.
 * Timestamps of past attempts are persisted across sessions via AsyncStorage.
 *
 * @param key          Unique identifier for the action (e.g. "prayer_submit")
 * @param windowMs     Rolling window in milliseconds
 * @param maxAttempts  Max allowed attempts within the window
 * @returns            { allowed: true } or { allowed: false, retryAfterMs }
 */
export async function checkRateLimit(
  key: string,
  windowMs: number,
  maxAttempts: number,
): Promise<{ allowed: boolean; retryAfterMs: number }> {
  const storageKey = KEY_PREFIX + key;
  const now = Date.now();

  let timestamps: number[] = [];
  try {
    const raw = await AsyncStorage.getItem(storageKey);
    if (raw) timestamps = JSON.parse(raw) as number[];
  } catch {
    // If storage read fails, allow the action rather than silently blocking.
  }

  const recent = timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxAttempts) {
    const oldest = Math.min(...recent);
    return { allowed: false, retryAfterMs: windowMs - (now - oldest) };
  }

  recent.push(now);
  try {
    await AsyncStorage.setItem(storageKey, JSON.stringify(recent));
  } catch {
    // Non-fatal — allow the action even if we can't persist the timestamp.
  }

  return { allowed: true, retryAfterMs: 0 };
}
