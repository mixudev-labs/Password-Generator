import { CHARSET_SYMBOLS_COMMON } from '../charsets';
import { getSecureRandomInt, pickRandom } from '../csprng';
import { entropyPool } from '../entropyPool';
import type { GeneratedResult, PassphraseLanguage, PassphraseOptions } from '../types';
import { ENGLISH_WORDLIST } from '../wordlists/english';
import { INDONESIAN_WORDLIST } from '../wordlists/indonesian';

export function getWordlist(language: PassphraseLanguage): readonly string[] {
  if (language === 'id') return INDONESIAN_WORDLIST;
  if (language === 'en') return ENGLISH_WORDLIST;
  return Array.from(new Set([...INDONESIAN_WORDLIST, ...ENGLISH_WORDLIST]));
}

export function resolvePassphraseWordCount(options: PassphraseOptions): number {
  const words = getWordlist(options.language);
  const bitsPerWord = Math.log2(words.length);
  if (options.lengthMode === 'bits') {
    let extraBits = 0;
    if (options.includeNumber) extraBits += Math.log2(900); // random 100..999
    if (options.includeSymbol) extraBits += Math.log2(CHARSET_SYMBOLS_COMMON.length);
    if (options.casing === 'random') extraBits += 0; // conservative estimate
    const needed = Math.ceil(Math.max(0, options.targetBits - extraBits) / bitsPerWord);
    return Math.max(3, Math.min(24, needed));
  }
  return Math.max(3, Math.min(24, options.wordCount));
}

function applyCasing(word: string, mode: PassphraseOptions['casing'], seed: Uint8Array | null): string {
  switch (mode) {
    case 'upper':
      return word.toUpperCase();
    case 'title':
      return word.charAt(0).toUpperCase() + word.slice(1);
    case 'random': {
      const roll = getSecureRandomInt(3, seed);
      if (roll === 0) return word.toLowerCase();
      if (roll === 1) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    case 'lower':
    default:
      return word.toLowerCase();
  }
}

export function generatePassphrase(options: PassphraseOptions): GeneratedResult {
  const words = getWordlist(options.language);
  const mixSeed = entropyPool.deriveMixSeed();
  const userEntropyMixed = entropyPool.hasUserEntropy();
  const poolState = entropyPool.getState();

  const wordCount = resolvePassphraseWordCount(options);
  const picked: string[] = [];

  for (let i = 0; i < wordCount; i++) {
    const raw = pickRandom(words, mixSeed);
    picked.push(applyCasing(raw, options.casing, mixSeed));
  }

  let extraBits = 0;
  if (options.casing === 'random') {
    extraBits += wordCount * Math.log2(3);
  }

  if (options.includeNumber) {
    const numPos = getSecureRandomInt(picked.length, mixSeed);
    const digits = 100 + getSecureRandomInt(900, mixSeed);
    picked[numPos] = `${picked[numPos]}${digits}`;
    extraBits += Math.log2(900 * picked.length);
  }

  if (options.includeSymbol) {
    const symPos = getSecureRandomInt(picked.length, mixSeed);
    const sym = pickRandom(CHARSET_SYMBOLS_COMMON.split(''), mixSeed);
    picked[symPos] = `${picked[symPos]}${sym}`;
    extraBits += Math.log2(CHARSET_SYMBOLS_COMMON.length * picked.length);
  }

  const separator = options.separator;
  const value = picked.join(separator);
  const theoreticalBits = +(wordCount * Math.log2(words.length) + extraBits).toFixed(1);

  return {
    value,
    metadata: {
      mode: 'passphrase',
      algorithm: userEntropyMixed
        ? `Diceware CSPRNG (${words.length.toLocaleString('id-ID')} kata) + Pool Mix`
        : `Diceware CSPRNG (${words.length.toLocaleString('id-ID')} kata) + Rejection Sampling`,
      theoreticalBits,
      poolSize: words.length,
      length: value.length,
      userEntropyMixed,
      poolFingerprint: poolState.fingerprint,
    },
    createdAt: Date.now(),
  };
}
