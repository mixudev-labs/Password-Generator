import type { PatternFinding } from './types';

const KEYBOARD_ROWS = [
  '1234567890-=',
  'qwertyuiop[]\\',
  'asdfghjkl;\'',
  'zxcvbnm,./',
  '~!@#$%^&*()_+',
];

const COMMON_WEAK_TOKENS = [
  'password', 'passw0rd', 'qwerty', 'admin', 'welcome', 'login', 'secret',
  'rahasi', 'rahasia', 'sandi', 'jakarta', 'indonesia', 'bandung', 'surabaya',
  'iloveyou', 'dragon', 'master', 'monkey', 'letmein', 'trustno', 'superman',
  'football', 'baseball', 'shadow', 'sunshine', 'abc123', '123456', '654321',
  '111111', '000000', '987654', '123123', 'bismillah', 'sayang', 'cinta',
  'ganteng', 'cantik', 'makan', 'tidur', 'hacker', 'matrix', 'qwertyuiop',
];

function findSequentialRuns(password: string): string[] {
  const lower = password.toLowerCase();
  const hits: string[] = [];
  let i = 0;

  while (i < lower.length - 2) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    const isAlnum = (ch: number) => (ch >= 48 && ch <= 57) || (ch >= 97 && ch <= 122);

    if (isAlnum(a) && isAlnum(b) && isAlnum(c)) {
      const d1 = b - a;
      const d2 = c - b;
      if ((d1 === 1 && d2 === 1) || (d1 === -1 && d2 === -1)) {
        let end = i + 3;
        while (end < lower.length && isAlnum(lower.charCodeAt(end)) && lower.charCodeAt(end) - lower.charCodeAt(end - 1) === d1) {
          end++;
        }
        hits.push(password.slice(i, end));
        i = end;
        continue;
      }
    }
    i++;
  }
  return hits;
}

function findKeyboardWalks(password: string): string[] {
  const lower = password.toLowerCase();
  const found: string[] = [];

  for (const row of KEYBOARD_ROWS) {
    const rev = row.split('').reverse().join('');
    for (let i = 0; i <= lower.length - 4; i++) {
      const sub = lower.slice(i, i + 4);
      if (row.includes(sub) || rev.includes(sub)) {
        found.push(password.slice(i, i + 4));
        i += 2;
      }
    }
  }
  return Array.from(new Set(found));
}

function findRepeatedChars(password: string): string[] {
  const matches = password.match(/(.)\1{2,}/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function findYearPatterns(password: string): string[] {
  const matches = password.match(/(?:19[5-9]\d|20[0-3]\d)/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function findCommonWeakWords(password: string): string[] {
  const lower = password.toLowerCase();
  return COMMON_WEAK_TOKENS.filter((token) => lower.includes(token));
}

export function detectPatterns(
  password: string,
  theoreticalBitsOverride?: number
): { findings: PatternFinding[]; totalPenaltyBits: number } {
  const findings: PatternFinding[] = [];
  let totalPenaltyBits = 0;

  if (!password) {
    return { findings, totalPenaltyBits: 0 };
  }

  // Only apply harsh word/year heuristics if it's NOT a huge cryptographic token/passphrase
  const isVeryLong = password.length >= 40;
  const seqRuns = findSequentialRuns(password);
  const kbdWalks = findKeyboardWalks(password);
  const repeats = findRepeatedChars(password);
  const years = findYearPatterns(password);
  const weakWords = findCommonWeakWords(password);

  if (weakWords.length > 0 && !isVeryLong) {
    const penalty = Math.min(48, weakWords.length * 18);
    totalPenaltyBits += penalty;
    findings.push({
      id: 'weak-word',
      severity: 'bad',
      title: 'Mengandung kata umum yang mudah ditebak AI',
      detail: `Terdeteksi pola umum (${weakWords.slice(0, 3).map((w) => `"${w}"`).join(', ')}). Model AI & kamus serangan memprioritaskan kata ini.`,
      bitPenalty: penalty,
    });
  }

  if (kbdWalks.length > 0 && !isVeryLong) {
    const penalty = Math.min(30, kbdWalks.length * 14);
    totalPenaltyBits += penalty;
    findings.push({
      id: 'kbd-walk',
      severity: 'bad',
      title: 'Pola jalur keyboard terdeteksi',
      detail: `Ditemukan urutan tombol berdekatan (${kbdWalks.slice(0, 3).join(', ')}).`,
      bitPenalty: penalty,
    });
  }

  if (seqRuns.length > 0) {
    // Long random Base64/Hex strings occasionally contain a random 3-char run by pure chance
    const isChanceRun = isVeryLong && seqRuns.every((s) => s.length <= 3);
    if (!isChanceRun) {
      const penalty = Math.min(24, seqRuns.length * 8);
      totalPenaltyBits += penalty;
      findings.push({
        id: 'seq-run',
        severity: isVeryLong ? 'warn' : 'bad',
        title: 'Urutan karakter berurutan',
        detail: `Pola berurutan seperti "${seqRuns.slice(0, 3).join(', ')}" dapat mempersempit ruang tebakan.`,
        bitPenalty: penalty,
      });
    }
  }

  if (repeats.length > 0 && !isVeryLong) {
    const penalty = Math.min(24, repeats.length * 9);
    totalPenaltyBits += penalty;
    findings.push({
      id: 'repeat',
      severity: 'warn',
      title: 'Karakter berulang berurutan',
      detail: `Pengulangan (${repeats.slice(0, 3).join(', ')}) menurunkan entropi efektif.`,
      bitPenalty: penalty,
    });
  }

  if (years.length > 0 && password.length < 24 && (!theoreticalBitsOverride || theoreticalBitsOverride < 90)) {
    totalPenaltyBits += 10;
    findings.push({
      id: 'year',
      severity: 'warn',
      title: 'Pola tahun terdeteksi',
      detail: `Angka tahun (${years.slice(0, 2).join(', ')}) sering muncul di pola serangan berbasis aturan.`,
      bitPenalty: 10,
    });
  }

  if (password.length < 12) {
    findings.push({
      id: 'short',
      severity: password.length < 8 ? 'bad' : 'warn',
      title: password.length < 8 ? 'Terlalu pendek' : 'Panjang moderat',
      detail: 'Untuk perlindungan modern jangka panjang, disarankan minimal 16 karakter acak atau 128-bit.',
      bitPenalty: 0,
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: 'clean',
      severity: 'good',
      title: 'Bebas pola yang mudah ditebak',
      detail: 'Tidak ditemukan kata umum, urutan tombol keyboard, atau repetisi mencurigakan. Sangat tahan terhadap prediksi AI.',
      bitPenalty: 0,
    });
  }

  return { findings, totalPenaltyBits };
}
