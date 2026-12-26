import { describe, expect, it } from 'vitest';
import { analyzePassword } from '../index';

describe('Password Analyzer', () => {
  it('flags weak predictable passwords with pattern penalties', () => {
    const res = analyzePassword('Password2026!');
    expect(res.findings.some((f) => f.id === 'weak-word')).toBe(true);
    expect(res.effectiveEntropyBits).toBeLessThan(res.poolEntropyBits);
  });

  it('detects keyboard walks', () => {
    const res = analyzePassword('Qwerty123456!');
    expect(res.findings.some((f) => f.id === 'kbd-walk')).toBe(true);
  });

  it('rates high-entropy random password as extremely strong', () => {
    const res = analyzePassword('X9$kL2#mP7@vQ4!nR8*tW5&zB3^jH6%yD1(cF0)', 256);
    expect(res.level).toBe('ekstrem');
    expect(res.effectiveEntropyBits).toBeGreaterThanOrEqual(200);
    expect(res.crackScenarios.length).toBe(4);
  });

  it('handles empty password gracefully', () => {
    const res = analyzePassword('');
    expect(res.effectiveEntropyBits).toBe(0);
    expect(res.composition.length).toBe(0);
  });
});
