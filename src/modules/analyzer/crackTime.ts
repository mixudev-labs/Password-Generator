import type { CrackScenario } from './types';

const LOG10_2 = Math.log10(2);

/**
 * Formats a huge duration expressed as log10(seconds) into crisp Indonesian text.
 */
export function formatLogDuration(log10Seconds: number): string {
  if (!Number.isFinite(log10Seconds) || log10Seconds <= -3) return 'Instan';
  const seconds = Math.pow(10, Math.min(log10Seconds, 12));

  if (log10Seconds < 0) return '< 1 detik';
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} detik`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} menit`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} jam`;
  if (seconds < 2629746) return `${Math.round(seconds / 86400)} hari`;
  if (seconds < 31556952) return `${Math.round(seconds / 2629746)} bulan`;

  const log10Years = log10Seconds - Math.log10(31556952);
  if (log10Years < 3) {
    const years = Math.pow(10, log10Years);
    return `${Math.round(years)} tahun`;
  }
  if (log10Years < 6) {
    return `${Math.round(Math.pow(10, log10Years - 3))} ribu thn`;
  }
  if (log10Years < 9) {
    return `${Math.round(Math.pow(10, log10Years - 6))} juta thn`;
  }
  if (log10Years < 12) {
    return `${Math.round(Math.pow(10, log10Years - 9))} miliar thn`;
  }
  if (log10Years < 15) {
    return `${Math.round(Math.pow(10, log10Years - 12))} triliun thn`;
  }

  // Beyond trillion years — express cleanly relative to age of universe (1.38e10 years)
  return `> 10^${Math.floor(log10Years)} tahun`;
}

const SCENARIOS = [
  {
    id: 'online-slow',
    label: 'Online Terbatas',
    sublabel: '100 tebakan / dtk',
    guessesPerSecond: 1e2,
  },
  {
    id: 'online-fast',
    label: 'Online Cepat',
    sublabel: '10 ribu tebakan / dtk',
    guessesPerSecond: 1e4,
  },
  {
    id: 'gpu-rig',
    label: 'Klaster GPU (Hash)',
    sublabel: '10 miliar hash / dtk',
    guessesPerSecond: 1e10,
  },
  {
    id: 'supercomputer',
    label: 'Superkomputer / AI',
    sublabel: '100 triliun / dtk',
    guessesPerSecond: 1e14,
  },
] as const;

export function estimateCrackTimes(effectiveEntropyBits: number): CrackScenario[] {
  // Average brute-force time is 50% of keyspace: (2^bits / 2) / rate = 2^(bits - 1) / rate
  const effectiveBits = Math.max(0, effectiveEntropyBits - 1);
  return SCENARIOS.map((s) => {
    const log10Seconds = effectiveBits * LOG10_2 - Math.log10(s.guessesPerSecond);
    return {
      id: s.id,
      label: s.label,
      sublabel: s.sublabel,
      guessesPerSecond: s.guessesPerSecond,
      log10Seconds,
      displayTime: formatLogDuration(log10Seconds),
    };
  });
}
