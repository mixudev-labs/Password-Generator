export const CHARSET_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const CHARSET_LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const CHARSET_NUMBERS = '0123456789';
export const CHARSET_SYMBOLS_COMMON = '!@#$%^&*()-_=+[]{}|;:,.<>?';
export const CHARSET_SYMBOLS_EXTENDED = '~`\'"/\\';
export const CHARSET_SYMBOLS_URL_SAFE = '-_.~!*()';

export const AMBIGUOUS_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|', '`', '\'', '"']);

export function deduplicateChars(input: string): string {
  return Array.from(new Set(input.split(''))).join('');
}

export function filterChars(
  source: string,
  excludeAmbiguous: boolean,
  customExclude: string
): string {
  const excludedSet = new Set(customExclude.split(''));
  let out = '';
  for (const ch of source) {
    if (excludeAmbiguous && AMBIGUOUS_CHARS.has(ch)) continue;
    if (excludedSet.has(ch)) continue;
    out += ch;
  }
  return out;
}

/**
 * Calculates minimum length required so that `length * log2(poolSize) >= targetBits`.
 */
export function calculateLengthForBits(targetBits: number, poolSize: number, minLen = 4, maxLen = 256): number {
  if (poolSize <= 1) return minLen;
  const bitsPerChar = Math.log2(poolSize);
  const raw = Math.ceil(targetBits / bitsPerChar);
  return Math.max(minLen, Math.min(maxLen, raw));
}
