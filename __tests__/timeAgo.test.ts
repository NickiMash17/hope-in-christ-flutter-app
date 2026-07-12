import { timeAgo } from '@/lib/utils';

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
    expect(result).not.toMatch(/ago|just now/);
  });

  it('handles exactly 1 minute ago', () => {
    const past = new Date(BASE - 60_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('1m ago');
  });

  it('handles exactly 1 hour ago', () => {
    const past = new Date(BASE - 3600_000).toISOString();
    expect(timeAgo(past, BASE)).toBe('1h ago');
  });
});
