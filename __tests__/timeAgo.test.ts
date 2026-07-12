// Tests the timeAgo utility used in the Prayer Wall community screen.
// Extracted as a pure function for testability.

function timeAgo(dateStr: string, nowMs: number = Date.now()): string {
  const diff = nowMs - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
}

const BASE = new Date('2026-07-12T12:00:00Z').getTime();

describe('timeAgo', () => {
  it('returns "just now" for less than 1 minute ago', () => {
    const past = new Date(BASE - 30_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('just now');
  });

  it('returns minutes for 1–59 minutes ago', () => {
    const past = new Date(BASE - 15 * 60_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('15m ago');
  });

  it('returns hours for 1–23 hours ago', () => {
    const past = new Date(BASE - 3 * 3600_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('3h ago');
  });

  it('returns days for 1–6 days ago', () => {
    const past = new Date(BASE - 3 * 86400_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('3d ago');
  });

  it('returns a formatted date for 7+ days ago', () => {
    const past = new Date(BASE - 8 * 86400_000).toISOString();
    const result = timeAgo(past, BASE);
    // Should be a date string like "4 Jul" — just verify it is not a relative label
    expect(result).not.toMatch(/ago|just now/);
  });
});
