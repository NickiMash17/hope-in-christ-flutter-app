// Moderation word list for community chat.
// Words are matched as whole words only (word-boundary regex), case-insensitive.
// Extend this list as needed — keep entries lowercase.
const BLOCKED_WORDS = [
  // Profanity
  'damn', 'hell', 'crap', 'ass', 'bastard', 'bitch', 'shit', 'fuck', 'fuk',
  'wtf', 'stfu', 'piss', 'prick', 'cock', 'dick', 'pussy', 'slut', 'whore',
  // Hate speech (abbreviated list — extend before launch)
  'nigger', 'nigga', 'faggot', 'fag', 'retard', 'kaffir',
  // Spam signals
  'click here', 'buy now', 'free money', 'casino',
];

export function filterProfanity(text: string): string {
  let result = text;
  for (const word of BLOCKED_WORDS) {
    // Escape any regex special chars in the word itself
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    result = result.replace(re, (match) => '*'.repeat(match.length));
  }
  return result;
}

export function containsBlocked(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
  });
}
