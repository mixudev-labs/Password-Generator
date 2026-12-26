import { describe, expect, it } from 'vitest';
import {
  AMBIGUOUS_CHARS,
  BIT_PRESETS,
  DEFAULT_CONFIG,
  entropyPool,
  generateCryptoToken,
  generatePassphrase,
  generatePin,
  generateRandomPassword,
  getWordlist,
} from '../index';
import { bytesToBase58, getSecureRandomInt } from '../csprng';

describe('CSPRNG Core', () => {
  it('generates values strictly within [0, max) with good uniformity', () => {
    const counts = new Array(10).fill(0);
    const N = 5000;
    for (let i = 0; i < N; i++) {
      const v = getSecureRandomInt(10);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(10);
      counts[v]++;
    }
    // Each bucket should sit comfortably near 500 (±150) for N=5000
    for (const c of counts) {
      expect(c).toBeGreaterThan(350);
      expect(c).toBeLessThan(650);
    }
  });

  it('supports every bit target preset accurately for random passwords', () => {
    for (const preset of BIT_PRESETS) {
      const res = generateRandomPassword({
        ...DEFAULT_CONFIG.random,
        lengthMode: 'bits',
        targetBits: preset.value,
      });
      expect(res.metadata.theoreticalBits).toBeGreaterThanOrEqual(preset.value);
      expect(res.value.length).toBe(res.metadata.length);
    }
  });

  it('respects excludeAmbiguous and noDuplicates rules', () => {
    const res = generateRandomPassword({
      ...DEFAULT_CONFIG.random,
      lengthMode: 'length',
      length: 24,
      excludeAmbiguous: true,
      noDuplicates: true,
    });
    expect(new Set(res.value).size).toBe(res.value.length);
    for (const ch of res.value) {
      expect(AMBIGUOUS_CHARS.has(ch)).toBe(false);
    }
  });

  it('calculates no-duplicate entropy from permutations, not powers', () => {
    const res = generateRandomPassword({
      ...DEFAULT_CONFIG.random,
      lengthMode: 'length',
      length: 4,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      noDuplicates: true,
      noSequential: false,
      requireEachSelected: false,
    });

    expect(res.metadata.theoreticalBits).toBeCloseTo(
      Math.log2(10 * 9 * 8 * 7),
      1
    );
  });

  it('encodes Base58 zero bytes without an extra character', () => {
    expect(bytesToBase58(new Uint8Array())).toBe('');
    expect(bytesToBase58(new Uint8Array([0]))).toBe('1');
    expect(bytesToBase58(new Uint8Array([0, 0]))).toBe('11');
    expect(bytesToBase58(new Uint8Array([0, 1]))).toBe('12');
  });

  it('has clean, deduplicated Diceware wordlists across languages', () => {
    const idWords = getWordlist('id');
    const enWords = getWordlist('en');
    const mixWords = getWordlist('mix');
    expect(idWords.length).toBeGreaterThan(500);
    expect(enWords.length).toBeGreaterThan(1000);
    expect(mixWords.length).toBeGreaterThan(idWords.length);
    expect(new Set(idWords).size).toBe(idWords.length);
    expect(new Set(enWords).size).toBe(enWords.length);
  });

  it('generates Diceware passphrases meeting target bits', () => {
    const res = generatePassphrase({
      ...DEFAULT_CONFIG.passphrase,
      lengthMode: 'bits',
      targetBits: 128,
      language: 'mix',
      includeNumber: true,
      includeSymbol: true,
    });
    expect(res.metadata.theoreticalBits).toBeGreaterThanOrEqual(128);
    expect(res.value.includes('-')).toBe(true);
  });

  it('generates valid cryptographic tokens across all formats', () => {
    const uuid = generateCryptoToken({ ...DEFAULT_CONFIG.token, format: 'uuid' });
    expect(uuid.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);

    const hex256 = generateCryptoToken({ ...DEFAULT_CONFIG.token, format: 'hex', targetBits: 256 });
    expect(hex256.value).toMatch(/^[0-9a-f]{64}$/);

    const api = generateCryptoToken({
      ...DEFAULT_CONFIG.token,
      format: 'api-key',
      targetBits: 256,
      apiPrefix: 'ck_live',
    });
    expect(api.value.startsWith('ck_live_')).toBe(true);

    const b32 = generateCryptoToken({ ...DEFAULT_CONFIG.token, format: 'base32', targetBits: 160 });
    expect(b32.value).toMatch(/^[A-Z2-7]+$/);
  });

  it('generates PINs without sequential or repeated runs when enabled', () => {
    const pin = generatePin({ length: 8, noSequential: true, noRepeats: true });
    expect(pin.value).toMatch(/^\d{8}$/);
    for (let i = 1; i < pin.value.length; i++) {
      expect(pin.value[i]).not.toBe(pin.value[i - 1]);
    }
  });

  it('mixes user entropy pool safely without failing', async () => {
    entropyPool.reset();
    entropyPool.feedPointerSample(12, 34);
    entropyPool.feedTextEntropy('custom-jitter-seed');
    const stirred = await entropyPool.stirWithSha256();
    expect(stirred.estimatedUserBits).toBeGreaterThan(0);
    const res = generateRandomPassword({ ...DEFAULT_CONFIG.random, targetBits: 256 });
    expect(res.metadata.userEntropyMixed).toBe(true);
    expect(res.metadata.theoreticalBits).toBeGreaterThanOrEqual(256);
    entropyPool.reset();
  });
});
