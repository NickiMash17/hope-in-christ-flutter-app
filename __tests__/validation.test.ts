import { isValidEmail, isValidPhone } from '@/lib/utils';

describe('isValidEmail', () => {
  it('accepts a normal email', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('rejects plain text with no @', () => {
    expect(isValidEmail('notanemail')).toBe(false);
  });

  it('rejects @ at position 0', () => {
    expect(isValidEmail('@nodomain.com')).toBe(false);
  });

  it('rejects missing dot in domain', () => {
    expect(isValidEmail('user@nodot')).toBe(false);
  });

  it('trims surrounding whitespace before validating', () => {
    expect(isValidEmail('  user@example.com  ')).toBe(true);
  });

  it('rejects empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });

  it('rejects whitespace-only string', () => {
    expect(isValidEmail('   ')).toBe(false);
  });

  it('rejects domain ending with a dot', () => {
    expect(isValidEmail('user@domain.')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('accepts a South African mobile number', () => {
    expect(isValidPhone('0821234567')).toBe(true);
  });

  it('accepts an international number with +', () => {
    expect(isValidPhone('+27821234567')).toBe(true);
  });

  it('accepts numbers with spaces', () => {
    expect(isValidPhone('082 123 4567')).toBe(true);
  });

  it('accepts numbers with dashes', () => {
    expect(isValidPhone('082-123-4567')).toBe(true);
  });

  it('rejects too-short numbers', () => {
    expect(isValidPhone('123')).toBe(false);
  });

  it('rejects alphabetic input', () => {
    expect(isValidPhone('abcdef')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidPhone('')).toBe(false);
  });
});
