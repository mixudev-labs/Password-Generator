import type { StrengthLevel } from '@/modules/analyzer';

export function formatBits(bits: number): string {
  return `${Number.isInteger(bits) ? bits : bits.toFixed(1)} bit`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 10) return 'Baru saja';
  if (diffSec < 60) return `${diffSec}d lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}j lalu`;
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

export function strengthColor(level: StrengthLevel): string {
  switch (level) {
    case 'sangat-lemah':
      return 'var(--danger)';
    case 'lemah':
      return '#d98a5f';
    case 'cukup':
      return 'var(--amber)';
    case 'kuat':
      return 'var(--cyan)';
    case 'sangat-kuat':
      return 'var(--accent-bright)';
    case 'ekstrem':
      return 'var(--accent-bright)';
  }
}

export function strengthGradient(level: StrengthLevel): string {
  switch (level) {
    case 'sangat-lemah':
      return 'var(--danger)';
    case 'lemah':
      return '#d98a5f';
    case 'cukup':
      return 'var(--amber)';
    case 'kuat':
      return 'var(--cyan)';
    case 'sangat-kuat':
      return 'var(--accent)';
    case 'ekstrem':
      return 'var(--accent-bright)';
  }
}

export function modeLabel(mode: string): string {
  switch (mode) {
    case 'random':
      return 'Acak';
    case 'passphrase':
      return 'Passphrase';
    case 'token':
      return 'Token';
    case 'pin':
      return 'PIN';
    default:
      return mode;
  }
}
