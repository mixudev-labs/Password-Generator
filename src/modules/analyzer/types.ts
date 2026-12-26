export type StrengthLevel = 'sangat-lemah' | 'lemah' | 'cukup' | 'kuat' | 'sangat-kuat' | 'ekstrem';

export interface CharacterComposition {
  length: number;
  uppercase: number;
  lowercase: number;
  numbers: number;
  symbols: number;
  whitespace: number;
  uniqueCount: number;
  alphabetSize: number;
}

export interface PatternFinding {
  id: string;
  severity: 'warn' | 'bad' | 'good';
  title: string;
  detail: string;
  bitPenalty: number;
}

export interface CrackScenario {
  id: string;
  label: string;
  sublabel: string;
  guessesPerSecond: number;
  log10Seconds: number;
  displayTime: string;
}

export interface PasswordAnalysis {
  password: string;
  composition: CharacterComposition;
  poolEntropyBits: number;
  shannonEntropyBits: number;
  effectiveEntropyBits: number;
  score: number; // 0-100
  level: StrengthLevel;
  levelLabel: string;
  findings: PatternFinding[];
  crackScenarios: CrackScenario[];
  uniformityScore: number; // 0-100
  bitPoints: number[]; // normalized 0-100 values for visual randomness strip
}
