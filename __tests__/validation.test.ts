// Pure validation logic extracted from register/[id].tsx and community.tsx
// Tests the business rules without rendering any UI.

function isValidEmail(email: string): boolean {
  const e = email.trim();
  return e.includes('@') && e.includes('.') && e.indexOf('@') !== 0;
}

function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\s/g, '');
  return /^[0-9+\-()]{7,15}$/.test(cleaned);
}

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

  it('rejects missing dot', () => {
    expect(isValidEmail('user@nodot')).toBe(false);
  });

  it('trims surrounding whitespace before validating', () => {
    expect(isValidEmail('  user@example.com  ')).toBe(true);
  });

  it('rejects empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('accepts a South African mobile number', () => {
    expect(isValidPhone('0821234567')).toBe(true);
  });

  it('accepts an international number', () => {
    expect(isValidPhone('+27821234567')).toBe(true);
  });

  it('accepts numbers with spaces', () => {
    expect(isValidPhone('082 123 4567')).toBe(true);
  });

  it('rejects too-short numbers', () => {
    expect(isValidPhone('123')).toBe(false);
  });

  it('rejects alphabetic input', () => {
    expect(isValidPhone('abcdef')).toBe(false);
  });
});
