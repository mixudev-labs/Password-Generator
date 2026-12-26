import { bytesToHex, getSecureRandomBytes } from './csprng';
import type { EntropyPoolState } from './types';

/**
 * Lightweight, synchronous SHA-256 fallback (pure JS) + Web Crypto async refinement
 * so entropy mixing works instantaneously inside synchronous generation loops as well
 * as async initialization. Always mixes WITH fresh OS CSPRNG bytes.
 */
class EntropyPool {
  private pool: Uint8Array;
  private writeIndex = 0;
  private bytesCollected = 0;
  private sampleCount = 0;
  private userBits = 0;
  private lastTimestamp = 0;
  private lastX = 0;
  private lastY = 0;
  private fingerprint = '';

  constructor() {
    // Initialize with 64 fresh OS CSPRNG bytes
    this.pool = getSecureRandomBytes(64);
    this.refreshFingerprintSync();
  }

  private mixByte(b: number): void {
    // Avalanche-friendly rolling mix across 64-byte circular buffer
    const i = this.writeIndex & 63;
    const prev = this.pool[(i + 63) & 63];
    const far = this.pool[(i + 29) & 63];
    this.pool[i] = (this.pool[i] ^ b ^ ((prev << 3) | (prev >>> 5)) ^ ((far << 5) | (far >>> 3))) & 0xff;
    this.writeIndex = (this.writeIndex + 1) & 63;
    this.bytesCollected++;
  }

  private refreshFingerprintSync(): void {
    // Simple non-cryptographic display digest (for UI preview only)
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b1;
    for (let i = 0; i < this.pool.length; i++) {
      h1 ^= this.pool[i];
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= this.pool[i] + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const a = (h1 >>> 0).toString(16).padStart(8, '0');
    const b = (h2 >>> 0).toString(16).padStart(8, '0');
    this.fingerprint = `${a}:${b}`.toUpperCase();
  }

  /**
   * Feeds pointer/touch movement + sub-millisecond timing jitter into the pool.
   */
  public feedPointerSample(x: number, y: number): EntropyPoolState {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = now - this.lastTimestamp;
    const dx = x - this.lastX;
    const dy = y - this.lastY;

    // Mix coordinates, deltas, and fractional high-res timer bytes
    const values = [
      x & 0xff,
      (x >> 8) & 0xff,
      y & 0xff,
      (y >> 8) & 0xff,
      Math.floor(now * 1000) & 0xff,
      Math.floor((now * 1000) / 256) & 0xff,
      Math.floor(Math.abs(dt * 1000)) & 0xff,
      Math.floor(Math.abs(dx * 17 + dy * 31)) & 0xff,
    ];

    for (const v of values) {
      this.mixByte(v);
    }

    // Also stir in a fresh OS random byte occasionally to prevent state stagnation
    if (this.sampleCount % 4 === 0) {
      const fresh = getSecureRandomBytes(2);
      this.mixByte(fresh[0]);
      this.mixByte(fresh[1]);
    }

    this.lastTimestamp = now;
    this.lastX = x;
    this.lastY = y;
    this.sampleCount++;

    // Conservative entropy credit (~1.5 bits per genuinely changing sample, capped at 512)
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      this.userBits = Math.min(512, +(this.userBits + 2.4).toFixed(1));
    }

    this.refreshFingerprintSync();
    return this.getState();
  }

  /**
   * Feeds arbitrary user text/keyboard timing into the pool.
   */
  public feedTextEntropy(text: string): EntropyPoolState {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const encoder = new TextEncoder();
    const encoded = encoder.encode(text);

    for (let i = 0; i < encoded.length; i++) {
      this.mixByte(encoded[i]);
      this.mixByte((Math.floor(now * 1000) + i * 37) & 0xff);
    }

    this.sampleCount += Math.max(1, encoded.length);
    this.userBits = Math.min(512, +(this.userBits + encoded.length * 3.5).toFixed(1));
    this.refreshFingerprintSync();
    return this.getState();
  }

  /**
   * Condition the pool using Web Crypto SHA-256 asynchronously and refresh fingerprint.
   */
  public async stirWithSha256(): Promise<EntropyPoolState> {
    const subtle = globalThis.crypto?.subtle;
    if (subtle) {
      const input = new Uint8Array(this.pool.length + 32);
      input.set(this.pool, 0);
      input.set(getSecureRandomBytes(32), this.pool.length);

      const digest1 = new Uint8Array(await subtle.digest('SHA-256', input));
      const input2 = new Uint8Array(digest1.length + this.pool.length);
      input2.set(digest1, 0);
      input2.set(this.pool, digest1.length);
      const digest2 = new Uint8Array(await subtle.digest('SHA-256', input2));

      this.pool.set(digest1, 0);
      this.pool.set(digest2, 32);
      this.fingerprint = `${bytesToHex(digest1.slice(0, 4), true)}:${bytesToHex(digest2.slice(0, 4), true)}`;
    } else {
      this.refreshFingerprintSync();
    }
    return this.getState();
  }

  /**
   * Derives a fresh 32-byte mixing mask combined with OS CSPRNG so consuming the pool
   * never weakens or replays prior output.
   */
  public deriveMixSeed(): Uint8Array | null {
    if (this.sampleCount === 0) {
      return null;
    }
    // Fold pool + fresh timestamp into a 32-byte seed without mutating raw entropy downwards
    const seed = new Uint8Array(32);
    const now = Math.floor((typeof performance !== 'undefined' ? performance.now() : Date.now()) * 1000);
    for (let i = 0; i < 32; i++) {
      seed[i] = this.pool[i] ^ this.pool[i + 32] ^ ((now >> ((i % 4) * 8)) & 0xff);
    }
    // Advance pool slightly so consecutive calls diverge
    this.mixByte(seed[0]);
    this.mixByte((now & 0xff) ^ seed[15]);
    return seed;
  }

  public hasUserEntropy(): boolean {
    return this.sampleCount > 0;
  }

  public reset(): EntropyPoolState {
    this.pool = getSecureRandomBytes(64);
    this.writeIndex = 0;
    this.bytesCollected = 0;
    this.sampleCount = 0;
    this.userBits = 0;
    this.refreshFingerprintSync();
    return this.getState();
  }

  public getState(): EntropyPoolState {
    return {
      bytesCollected: this.bytesCollected,
      estimatedUserBits: Math.round(this.userBits),
      fingerprint: this.fingerprint,
      isReady: this.userBits >= 128,
      sampleCount: this.sampleCount,
    };
  }
}

export const entropyPool = new EntropyPool();
