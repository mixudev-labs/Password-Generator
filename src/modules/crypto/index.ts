import { generateCryptoToken } from './generators/cryptoToken';
import { generatePassphrase, getWordlist, resolvePassphraseWordCount } from './generators/passphrase';
import { generatePin } from './generators/pin';
import { buildRandomPools, generateRandomPassword, resolveRandomLength } from './generators/randomPassword';
import type { BitTarget, GeneratedResult, GeneratorConfig } from './types';

export * from './types';
export {
  CHARSET_LOWER,
  CHARSET_NUMBERS,
  CHARSET_SYMBOLS_COMMON,
  CHARSET_SYMBOLS_EXTENDED,
  CHARSET_SYMBOLS_URL_SAFE,
  CHARSET_UPPER,
  AMBIGUOUS_CHARS,
  calculateEntropyBits,
  calculateLengthForBits,
} from './charsets';
export { entropyPool } from './entropyPool';
export {
  buildRandomPools,
  resolveRandomLength,
  generateRandomPassword,
  generatePassphrase,
  getWordlist,
  resolvePassphraseWordCount,
  generateCryptoToken,
  generatePin,
};

export const BIT_PRESETS: readonly { value: BitTarget; label: string; tier: string }[] = [
  { value: 64, label: '64-bit', tier: 'Dasar' },
  { value: 128, label: '128-bit', tier: 'Standar' },
  { value: 160, label: '160-bit', tier: 'Tinggi' },
  { value: 192, label: '192-bit', tier: 'Enterprise' },
  { value: 256, label: '256-bit', tier: 'Militer' },
  { value: 384, label: '384-bit', tier: 'Ultra' },
  { value: 512, label: '512-bit', tier: 'Master' },
];

export const DEFAULT_CONFIG: GeneratorConfig = {
  mode: 'random',
  random: {
    lengthMode: 'bits',
    targetBits: 128,
    length: 22,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    extendedSymbols: false,
    urlSafeOnly: false,
    excludeAmbiguous: false,
    noDuplicates: false,
    noSequential: true,
    requireEachSelected: true,
    customInclude: '',
    customExclude: '',
  },
  passphrase: {
    lengthMode: 'bits',
    targetBits: 128,
    wordCount: 10,
    language: 'mix',
    separator: '-',
    casing: 'title',
    includeNumber: true,
    includeSymbol: false,
  },
  token: {
    format: 'base64url',
    targetBits: 256,
    apiPrefix: 'ck_live',
    groupSize: 4,
  },
  pin: {
    length: 8,
    noSequential: true,
    noRepeats: true,
  },
};

export function generateByConfig(config: GeneratorConfig): GeneratedResult {
  switch (config.mode) {
    case 'passphrase':
      return generatePassphrase(config.passphrase);
    case 'token':
      return generateCryptoToken(config.token);
    case 'pin':
      return generatePin(config.pin);
    case 'random':
    default:
      return generateRandomPassword(config.random);
  }
}
