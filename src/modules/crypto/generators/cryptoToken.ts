import {
  bytesToBase32,
  bytesToBase58,
  bytesToBase64,
  bytesToBase64Url,
  bytesToHex,
  generateUuidV4,
  getSecureRandomBytes,
  pickRandom,
} from '../csprng';
import { entropyPool } from '../entropyPool';
import type { GeneratedResult, TokenOptions } from '../types';

const GROUPED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Base32-like unambiguous

export function generateCryptoToken(options: TokenOptions): GeneratedResult {
  const mixSeed = entropyPool.deriveMixSeed();
  const userEntropyMixed = entropyPool.hasUserEntropy();
  const poolState = entropyPool.getState();

  const byteCount = Math.ceil(options.targetBits / 8);
  let value = '';
  let theoreticalBits: number = options.targetBits;
  let poolSize = 256;
  let algorithm = userEntropyMixed
    ? 'Web Crypto CSPRNG Bytes + SHA-256 Pool Mix'
    : 'Web Crypto CSPRNG Raw Entropy Bytes';

  switch (options.format) {
    case 'uuid': {
      value = generateUuidV4(mixSeed);
      theoreticalBits = 122; // RFC 4122 v4 has 122 random bits
      poolSize = 16;
      algorithm = 'RFC 4122 UUID v4 (CSPRNG 122-bit)';
      break;
    }
    case 'hex': {
      value = bytesToHex(getSecureRandomBytes(byteCount, mixSeed), false);
      poolSize = 16;
      break;
    }
    case 'hex-upper': {
      value = bytesToHex(getSecureRandomBytes(byteCount, mixSeed), true);
      poolSize = 16;
      break;
    }
    case 'base64': {
      value = bytesToBase64(getSecureRandomBytes(byteCount, mixSeed));
      poolSize = 64;
      break;
    }
    case 'base64url': {
      value = bytesToBase64Url(getSecureRandomBytes(byteCount, mixSeed));
      poolSize = 64;
      break;
    }
    case 'base32': {
      value = bytesToBase32(getSecureRandomBytes(byteCount, mixSeed));
      poolSize = 32;
      break;
    }
    case 'base58': {
      value = bytesToBase58(getSecureRandomBytes(byteCount, mixSeed));
      poolSize = 58;
      break;
    }
    case 'api-key': {
      const prefix = options.apiPrefix.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      const secret = bytesToBase64Url(getSecureRandomBytes(byteCount, mixSeed));
      value = prefix ? `${prefix}_${secret}` : secret;
      poolSize = 64;
      algorithm = 'Prefixed API Secret (Base64URL CSPRNG)';
      break;
    }
    case 'grouped': {
      const groupSize = Math.max(3, Math.min(8, options.groupSize || 4));
      const charsNeeded = Math.ceil(options.targetBits / Math.log2(GROUPED_ALPHABET.length));
      const alphabet = GROUPED_ALPHABET.split('');
      const chars: string[] = [];
      for (let i = 0; i < charsNeeded; i++) {
        chars.push(pickRandom(alphabet, mixSeed));
      }
      const chunks: string[] = [];
      for (let i = 0; i < chars.length; i += groupSize) {
        chunks.push(chars.slice(i, i + groupSize).join(''));
      }
      value = chunks.join('-');
      poolSize = GROUPED_ALPHABET.length;
      theoreticalBits = +(charsNeeded * Math.log2(GROUPED_ALPHABET.length)).toFixed(1);
      algorithm = 'Grouped Recovery Key (Unambiguous 32-char CSPRNG)';
      break;
    }
  }

  return {
    value,
    metadata: {
      mode: 'token',
      algorithm,
      theoreticalBits: +theoreticalBits.toFixed(1),
      poolSize,
      length: value.length,
      userEntropyMixed,
      poolFingerprint: poolState.fingerprint,
    },
    createdAt: Date.now(),
  };
}
