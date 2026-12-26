import type { GeneratorMode } from '@/modules/crypto';

export interface HistoryEntry {
  id: string;
  value: string;
  mode: GeneratorMode;
  bits: number;
  length: number;
  label?: string;
  createdAt: number;
}
