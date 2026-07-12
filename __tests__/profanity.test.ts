import { filterProfanity, containsBlocked } from '../lib/profanity';

describe('filterProfanity', () => {
  it('replaces a blocked word with asterisks of the same length', () => {
    expect(filterProfanity('damn it')).toBe('**** it');
  });

  it('is case-insensitive', () => {
    expect(filterProfanity('DAMN it')).toBe('**** it');
    expect(filterProfanity('Damn it')).toBe('**** it');
  });

  it('does not replace substrings inside longer words', () => {
    // "hell" inside "shell" or "hello" must NOT be replaced
    expect(filterProfanity('hello shell')).toBe('hello shell');
  });

  it('replaces multiple occurrences in one string', () => {
    const result = filterProfanity('damn this crap is damn');
    expect(result).toBe('**** this **** is ****');
  });

  it('leaves clean text unchanged', () => {
    const text = 'Praise the Lord, what a blessing!';
    expect(filterProfanity(text)).toBe(text);
  });

  it('replaces stronger profanity', () => {
    const result = filterProfanity('what the fuck');
    expect(result).toContain('****');
    expect(result).not.toContain('fuck');
  });
});

describe('containsBlocked', () => {
  it('returns true for a blocked word', () => {
    expect(containsBlocked('this is crap')).toBe(true);
  });

  it('returns false for clean text', () => {
    expect(containsBlocked('God is good all the time')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(containsBlocked('CRAP')).toBe(true);
  });

  it('returns false for substring-only matches', () => {
    expect(containsBlocked('hello shell')).toBe(false);
  });
});
