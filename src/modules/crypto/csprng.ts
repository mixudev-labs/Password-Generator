/**
 * Cryptographically Secure Pseudo-Random Number Generator (CSPRNG) utilities.
 *
 * Design principles:
 * - Exclusively backed by Web Crypto API (`crypto.getRandomValues`).
 * - Never falls back to `Math.random()`.
 * - Uses strict rejection sampling for zero modulo bias across any range.
 * - Optional SHA-256 CTR-style XOR mixing with user-contributed entropy pool
 *   (defense-in-depth: strictly additive, never degrades OS CSPRNG quality).
 */

const UINT32_MAX = 0x100000000; // 2^32

function getCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('Browser tidak mendukung Web Crypto API (CSPRNG). Gunakan browser modern.');
  }
  return c;
}

/**
 * Generates `length` cryptographically secure random bytes.
 * If an extra seed byte array is provided (from the SHA-256 entropy pool),
 * it is XOR-mixed with fresh OS CSPRNG output using a rotating key schedule.
 */
export function getSecureRandomBytes(length: number, extraSeed?: Uint8Array | null): Uint8Array {
  const crypto = getCrypto();
  const output = new Uint8Array(length);

  // crypto.getRandomValues has a 65536-byte limit per call
  const chunkSize = 65536;
  for (let offset = 0; offset < length; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, length);
    crypto.getRandomValues(output.subarray(offset, end));
  }

  if (extraSeed && extraSeed.length > 0) {
    for (let i = 0; i < length; i++) {
      output[i] ^= extraSeed[i % extraSeed.length];
    }
  }

  return output;
}

/**
 * Generates a uniformly distributed random unsigned 32-bit integer
 * using OS CSPRNG (with optional XOR mixing from extra entropy seed).
 */
export function getSecureUint32(extraSeed?: Uint8Array | null): number {
  const bytes = getSecureRandomBytes(4, extraSeed);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(0, false);
}

/**
 * Returns a uniformly distributed random integer in [0, max) with ZERO modulo bias
 * via strict rejection sampling.
 */
export function getSecureRandomInt(max: number, extraSeed?: Uint8Array | null): number {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error(`Parameter max harus bilangan bulat positif, diterima: ${max}`);
  }
  if (max === 1) return 0;

  if (max > UINT32_MAX) {
    throw new Error(`Parameter max melebihi batas 2^32: ${max}`);
  }

  // Largest multiple of `max` that fits in [0, 2^32)
  const limit = Math.floor(UINT32_MAX / max) * max;
  let value: number;

  // Reject any value >= limit so distribution is perfectly uniform
  do {
    value = getSecureUint32(extraSeed);
  } while (value >= limit);

  return value % max;
}

/**
 * Picks a random element from a non-empty array using unbiased CSPRNG.
 */
export function pickRandom<T>(items: readonly T[], extraSeed?: Uint8Array | null): T {
  if (items.length === 0) {
    throw new Error('Tidak dapat memilih elemen dari array kosong.');
  }
  return items[getSecureRandomInt(items.length, extraSeed)];
}

/**
 * Performs an unbiased cryptographic Fisher-Yates shuffle on an array copy.
 */
export function secureShuffle<T>(items: readonly T[], extraSeed?: Uint8Array | null): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1, extraSeed);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Returns a random boolean with 50/50 probability using CSPRNG.
 */
export function getSecureBoolean(extraSeed?: Uint8Array | null): boolean {
  return (getSecureRandomBytes(1, extraSeed)[0] & 1) === 1;
}

/**
 * Converts a Uint8Array to a lowercase hex string.
 */
export function bytesToHex(bytes: Uint8Array, uppercase = false): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return uppercase ? out.toUpperCase() : out;
}

/**
 * Converts a Uint8Array to standard Base64.
 */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Converts a Uint8Array to URL-safe Base64 without padding.
 */
export function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * Converts a Uint8Array to RFC 4648 Base32 (no padding).
 */
export function bytesToBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/**
 * Converts a Uint8Array to Bitcoin-style Base58 (omits 0, O, I, l).
 */
export function bytesToBase58(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';

  const leadingZeroes = bytes.findIndex((byte) => byte !== 0);
  const firstNonZero = leadingZeroes === -1 ? bytes.length : leadingZeroes;
  const digits = firstNonZero === bytes.length ? [] : [0];

  for (let i = firstNonZero; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }

  let output = BASE58_ALPHABET[0].repeat(firstNonZero);
  for (let i = digits.length - 1; i >= 0; i--) {
    output += BASE58_ALPHABET[digits[i]];
  }
  return output;
}

/**
 * Generates an RFC 4122 Version 4 UUID strictly from CSPRNG bytes.
 */
export function generateUuidV4(extraSeed?: Uint8Array | null): string {
  const bytes = getSecureRandomBytes(16, extraSeed);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant RFC 4122
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
