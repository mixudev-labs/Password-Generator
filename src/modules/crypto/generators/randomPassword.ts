import {
  calculateEntropyBits,
  calculateLengthForBits,
  CHARSET_LOWER,
  CHARSET_NUMBERS,
  CHARSET_SYMBOLS_COMMON,
  CHARSET_SYMBOLS_EXTENDED,
  CHARSET_SYMBOLS_URL_SAFE,
  CHARSET_UPPER,
  deduplicateChars,
  filterChars,
} from '../charsets';
import { pickRandom, secureShuffle } from '../csprng';
import { entropyPool } from '../entropyPool';
import type { GeneratedResult, RandomOptions } from '../types';

export interface CharacterPools {
  pools: string[];
  combined: string;
}

export function buildRandomPools(options: RandomOptions): CharacterPools {
  const pools: string[] = [];

  if (options.uppercase) {
    const p = filterChars(CHARSET_UPPER, options.excludeAmbiguous, options.customExclude);
    if (p.length > 0) pools.push(p);
  }
  if (options.lowercase) {
    const p = filterChars(CHARSET_LOWER, options.excludeAmbiguous, options.customExclude);
    if (p.length > 0) pools.push(p);
  }
  if (options.numbers) {
    const p = filterChars(CHARSET_NUMBERS, options.excludeAmbiguous, options.customExclude);
    if (p.length > 0) pools.push(p);
  }
  if (options.symbols) {
    const baseSym = options.urlSafeOnly
      ? CHARSET_SYMBOLS_URL_SAFE
      : options.extendedSymbols
        ? CHARSET_SYMBOLS_COMMON + CHARSET_SYMBOLS_EXTENDED
        : CHARSET_SYMBOLS_COMMON;
    const p = filterChars(baseSym, options.excludeAmbiguous, options.customExclude);
    if (p.length > 0) pools.push(p);
  }
  if (options.customInclude.trim().length > 0) {
    const cleaned = deduplicateChars(
      filterChars(options.customInclude, false, options.customExclude)
    );
    if (cleaned.length > 0) pools.push(cleaned);
  }

  const combined = deduplicateChars(pools.join(''));
  return { pools, combined };
}

function isSequentialPair(a: string, b: string): boolean {
  if (!a || !b) return false;
  const codeA = a.toLowerCase().charCodeAt(0);
  const codeB = b.toLowerCase().charCodeAt(0);
  const isAlphaNumA = (codeA >= 48 && codeA <= 57) || (codeA >= 97 && codeA <= 122);
  const isAlphaNumB = (codeB >= 48 && codeB <= 57) || (codeB >= 97 && codeB <= 122);
  if (!isAlphaNumA || !isAlphaNumB) return false;
  return Math.abs(codeA - codeB) === 1;
}

function hasSequentialRun(chars: string[]): boolean {
  for (let i = 0; i < chars.length - 2; i++) {
    const d1 = chars[i + 1].toLowerCase().charCodeAt(0) - chars[i].toLowerCase().charCodeAt(0);
    const d2 = chars[i + 2].toLowerCase().charCodeAt(0) - chars[i + 1].toLowerCase().charCodeAt(0);
    if ((d1 === 1 && d2 === 1) || (d1 === -1 && d2 === -1)) {
      if (isSequentialPair(chars[i], chars[i + 1]) && isSequentialPair(chars[i + 1], chars[i + 2])) {
        return true;
      }
    }
  }
  return false;
}

export function resolveRandomLength(options: RandomOptions, poolSize: number): number {
  if (options.lengthMode === 'bits') {
    return calculateLengthForBits(options.targetBits, poolSize, 4, 256, options.noDuplicates);
  }
  return Math.max(4, Math.min(256, options.length));
}

export function generateRandomPassword(options: RandomOptions): GeneratedResult {
  const { pools, combined } = buildRandomPools(options);
  if (combined.length === 0) {
    throw new Error('Aktifkan minimal satu kategori karakter atau isi karakter kustom.');
  }

  const mixSeed = entropyPool.deriveMixSeed();
  const userEntropyMixed = entropyPool.hasUserEntropy();
  const poolState = entropyPool.getState();

  const poolChars = combined.split('');
  let targetLength = resolveRandomLength(options, poolChars.length);
  const warnings: string[] = [];

  if (options.noDuplicates && targetLength > poolChars.length) {
    warnings.push(`Opsi "Tanpa duplikat" dibatasi oleh jumlah karakter unik (${poolChars.length}). Panjang disesuaikan otomatis.`);
    targetLength = poolChars.length;
  }

  if (options.requireEachSelected && pools.length > targetLength) {
    warnings.push(`Panjang disesuaikan menjadi ${pools.length} agar tiap kategori terpilih dapat diwakili.`);
    targetLength = pools.length;
  }

  if (
    options.lengthMode === 'bits' &&
    options.noDuplicates &&
    calculateEntropyBits(targetLength, poolChars.length, true) < options.targetBits
  ) {
    warnings.push(`Target ${options.targetBits}-bit tidak dapat dicapai tanpa duplikat dengan ${poolChars.length} karakter unik.`);
  }

  const attemptBuild = (): string => {
    const chosen: string[] = [];
    const used = new Set<string>();

    // Optionally guarantee at least one char from each selected category
    if (options.requireEachSelected && pools.length <= targetLength) {
      for (const pool of pools) {
        const available = options.noDuplicates
          ? pool.split('').filter((c) => !used.has(c))
          : pool.split('');
        if (available.length > 0) {
          const ch = pickRandom(available, mixSeed);
          chosen.push(ch);
          if (options.noDuplicates) used.add(ch);
        }
      }
    }

    // Fill the remainder uniformly via rejection-sampled CSPRNG
    while (chosen.length < targetLength) {
      const available = options.noDuplicates
        ? poolChars.filter((c) => !used.has(c))
        : poolChars;
      if (available.length === 0) break;
      const ch = pickRandom(available, mixSeed);
      chosen.push(ch);
      if (options.noDuplicates) used.add(ch);
    }

    // Cryptographic Fisher-Yates shuffle eliminates position predictability
    return secureShuffle(chosen, mixSeed).join('');
  };

  let password = attemptBuild();

  // Optional anti-sequential rejection loop (bounded attempts)
  if (options.noSequential) {
    let attempts = 0;
    while (hasSequentialRun(password.split('')) && attempts < 24) {
      password = attemptBuild();
      attempts++;
    }
  }

  const theoreticalBits = +calculateEntropyBits(
    password.length,
    poolChars.length,
    options.noDuplicates
  ).toFixed(1);

  return {
    value: password,
    metadata: {
      mode: 'random',
      algorithm: userEntropyMixed
        ? 'Web Crypto CSPRNG + Rejection Sampling + SHA-256 Pool Mix'
        : 'Web Crypto CSPRNG + Rejection Sampling + Fisher-Yates',
      theoreticalBits,
      poolSize: poolChars.length,
      length: password.length,
      userEntropyMixed,
      poolFingerprint: poolState.fingerprint,
      warning: warnings.length > 0 ? warnings.join(' ') : undefined,
    },
    createdAt: Date.now(),
  };
}
