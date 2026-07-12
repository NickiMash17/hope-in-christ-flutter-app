import { truncate, capitalize } from '@/lib/utils';

describe('truncate', () => {
  it('returns the string unchanged when within limit', () => {
    expect(truncate('Hello', 10)).toBe('Hello');
  });

  it('truncates and appends ellipsis when over limit', () => {
    expect(truncate('Hello World', 8)).toBe('Hello W…');
  });

  it('handles exactly at the limit', () => {
    expect(truncate('Hello', 5)).toBe('Hello');
  });

  it('handles empty string', () => {
    expect(truncate('', 5)).toBe('');
  });
});

describe('capitalize', () => {
  it('capitalizes first letter and lowercases rest', () => {
    expect(capitalize('HELLO')).toBe('Hello');
  });

  it('handles already-capitalized string', () => {
    expect(capitalize('World')).toBe('World');
  });

  it('handles lowercase input', () => {
    expect(capitalize('test')).toBe('Test');
  });

  it('handles empty string', () => {
    expect(capitalize('')).toBe('');
  });

  it('handles single character', () => {
    expect(capitalize('a')).toBe('A');
  });
});
