import { getSecureRandomInt } from '../csprng';
import { entropyPool } from '../entropyPool';
import type { GeneratedResult, PinOptions } from '../types';

function hasSequentialDigits(pin: string): boolean {
  for (let i = 0; i < pin.length - 2; i++) {
    const a = pin.charCodeAt(i);
    const b = pin.charCodeAt(i + 1);
    const c = pin.charCodeAt(i + 2);
    if ((b - a === 1 && c - b === 1) || (b - a === -1 && c - b === -1)) {
      return true;
    }
  }
  return false;
}

function hasRepeatedRun(pin: string): boolean {
  for (let i = 0; i < pin.length - 2; i++) {
    if (pin[i] === pin[i + 1] && pin[i + 1] === pin[i + 2]) return true;
  }
  return false;
}

export function generatePin(options: PinOptions): GeneratedResult {
  const mixSeed = entropyPool.deriveMixSeed();
  const userEntropyMixed = entropyPool.hasUserEntropy();
  const poolState = entropyPool.getState();

  const length = Math.max(4, Math.min(32, options.length));

  const build = (): string => {
    let out = '';
    for (let i = 0; i < length; i++) {
      let digit = getSecureRandomInt(10, mixSeed);
      if (options.noRepeats && i > 0 && String(digit) === out[i - 1]) {
        let guard = 0;
        while (String(digit) === out[i - 1] && guard < 12) {
          digit = getSecureRandomInt(10, mixSeed);
          guard++;
        }
      }
      out += String(digit);
    }
    return out;
  };

  let value = build();
  let attempts = 0;
  while (
    attempts < 32 &&
    ((options.noSequential && hasSequentialDigits(value)) ||
      (options.noRepeats && hasRepeatedRun(value)))
  ) {
    value = build();
    attempts++;
  }

  const theoreticalBits = +(length * Math.log2(10)).toFixed(1);

  return {
    value,
    metadata: {
      mode: 'pin',
      algorithm: userEntropyMixed
        ? 'CSPRNG Numeric PIN + Pool Mix'
        : 'CSPRNG Numeric PIN (Rejection Sampling)',
      theoreticalBits,
      poolSize: 10,
      length: value.length,
      userEntropyMixed,
      poolFingerprint: poolState.fingerprint,
    },
    createdAt: Date.now(),
  };
}
