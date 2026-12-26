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
 * Returns the maximum theoretical entropy of a generated string.
 * Without duplicate suppression, each position has `poolSize` choices.
 * With duplicate suppression, the space is a permutation instead of a power.
 */
export function calculateEntropyBits(
  length: number,
  poolSize: number,
  noDuplicates = false
): number {
  if (length <= 0 || poolSize <= 1) return 0;
  if (!noDuplicates) return length * Math.log2(poolSize);
  if (length > poolSize) return 0;

  let bits = 0;
  for (let index = 0; index < length; index++) {
    bits += Math.log2(poolSize - index);
  }
  return bits;
}

/**
 * Calculates minimum length required to reach `targetBits`.
 */
export function calculateLengthForBits(
  targetBits: number,
  poolSize: number,
  minLen = 4,
  maxLen = 256,
  noDuplicates = false
): number {
  if (poolSize <= 1) return minLen;

  const upperBound = noDuplicates ? Math.min(maxLen, poolSize) : maxLen;
  let length = Math.max(0, minLen);
  while (length < upperBound && calculateEntropyBits(length, poolSize, noDuplicates) < targetBits) {
    length++;
  }
  return Math.max(minLen, Math.min(upperBound, length));
}
