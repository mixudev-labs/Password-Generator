export type GeneratorMode = 'random' | 'passphrase' | 'token' | 'pin';

export type BitTarget = 64 | 128 | 160 | 192 | 256 | 384 | 512;

export type LengthMode = 'bits' | 'length';

export type PassphraseLanguage = 'id' | 'en' | 'mix';
export type PassphraseCase = 'lower' | 'title' | 'upper' | 'random';

export type TokenFormat =
  | 'hex'
  | 'hex-upper'
  | 'base64'
  | 'base64url'
  | 'base32'
  | 'base58'
  | 'uuid'
  | 'api-key'
  | 'grouped';

export interface RandomOptions {
  lengthMode: LengthMode;
  targetBits: BitTarget;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  extendedSymbols: boolean;
  urlSafeOnly: boolean;
  excludeAmbiguous: boolean;
  noDuplicates: boolean;
  noSequential: boolean;
  requireEachSelected: boolean;
  customInclude: string;
  customExclude: string;
}

export interface PassphraseOptions {
  lengthMode: LengthMode;
  targetBits: BitTarget;
  wordCount: number;
  language: PassphraseLanguage;
  separator: string;
  casing: PassphraseCase;
  includeNumber: boolean;
  includeSymbol: boolean;
}

export interface TokenOptions {
  format: TokenFormat;
  targetBits: BitTarget;
  apiPrefix: string;
  groupSize: number;
}

export interface PinOptions {
  length: number;
  noSequential: boolean;
  noRepeats: boolean;
}

export interface GeneratorConfig {
  mode: GeneratorMode;
  random: RandomOptions;
  passphrase: PassphraseOptions;
  token: TokenOptions;
  pin: PinOptions;
}

export interface GenerationMetadata {
  mode: GeneratorMode;
  algorithm: string;
  theoreticalBits: number;
  poolSize: number;
  length: number;
  userEntropyMixed: boolean;
  poolFingerprint: string;
  warning?: string;
}

export interface GeneratedResult {
  value: string;
  metadata: GenerationMetadata;
  createdAt: number;
}

export interface EntropyPoolState {
  bytesCollected: number;
  estimatedUserBits: number;
  fingerprint: string;
  isReady: boolean;
  sampleCount: number;
}
