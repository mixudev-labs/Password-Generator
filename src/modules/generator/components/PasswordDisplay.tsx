import { AlertCircle, Check, Clock, Copy, Eye, EyeOff, Palette, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { PasswordAnalysis } from '@/modules/analyzer';
import type { GeneratedResult } from '@/modules/crypto';
import { PasswordTokens } from '@/shared/components/PasswordTokens';
import { formatBits, strengthColor, strengthGradient } from '@/shared/utils/format';

interface PasswordDisplayProps {
  result: GeneratedResult;
  analysis: PasswordAnalysis;
  copied: boolean;
  countdown: number | null;
  autoClearSeconds: number;
  refreshKey: number;
  onCopy: () => void;
  onRegenerate: () => void;
  onChangeAutoClear: (sec: number) => void;
}

const CLEAR_OPTIONS = [0, 15, 30, 60];

export function PasswordDisplay({
  result,
  analysis,
  copied,
  countdown,
  autoClearSeconds,
  refreshKey,
  onCopy,
  onRegenerate,
  onChangeAutoClear,
}: PasswordDisplayProps) {
  const [masked, setMasked] = useState(false);
  const [colorize, setColorize] = useState(true);
  const [spinning, setSpinning] = useState(false);

  const handleRegen = () => {
    setSpinning(true);
    onRegenerate();
    window.setTimeout(() => setSpinning(false), 360);
  };

  const strengthClr = strengthColor(analysis.level);
  const strengthGrad = strengthGradient(analysis.level);
  const meterPct = Math.min(100, Math.max(4, (analysis.effectiveEntropyBits / 256) * 100));

  const len = result.value.length;
  const textSizeClass =
    len > 72
      ? 'text-sm sm:text-[15px] leading-relaxed'
      : len > 42
        ? 'text-base sm:text-lg leading-relaxed'
        : len > 24
          ? 'text-lg sm:text-[22px] leading-snug'
          : 'text-xl sm:text-[28px] leading-tight';

  return (
    <section
      aria-label="Password yang dihasilkan"
      className="vault-card rounded-2xl p-5 sm:p-6"
    >
      {/* Quiet meta line */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: strengthClr }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: strengthClr }} />
            {analysis.levelLabel}
          </span>
          <span style={{ color: 'var(--border-strong)' }}>·</span>
          <span className="font-mono-code tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {formatBits(result.metadata.theoreticalBits)}
          </span>
          <span style={{ color: 'var(--border-strong)' }}>·</span>
          <span className="font-mono-code tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {result.metadata.length} kar.
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setColorize((v) => !v)}
            title={colorize ? 'Matikan warna karakter' : 'Aktifkan warna karakter'}
            aria-label="Ubah warna karakter"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
            style={{
              backgroundColor: colorize ? 'var(--bg-chip)' : 'transparent',
              color: colorize ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            <Palette className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMasked((v) => !v)}
            title={masked ? 'Tampilkan' : 'Sembunyikan'}
            aria-label={masked ? 'Tampilkan password' : 'Sembunyikan password'}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
            style={{
              backgroundColor: masked ? 'var(--bg-chip)' : 'transparent',
              color: masked ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            {masked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Password output surface */}
      <div
        onClick={onCopy}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onCopy();
        }}
        title="Klik untuk menyalin"
        className="vault-card-inset flex min-h-[112px] items-center justify-center rounded-xl px-5 py-6 text-center transition-colors hover:border-[var(--border-strong)] sm:min-h-[126px]"
      >
        <div
          key={refreshKey}
          className={`font-mono-code animate-pw-refresh w-full break-all font-medium tracking-[0.03em] select-all ${textSizeClass}`}
        >
          <PasswordTokens value={result.value} colorize={colorize} masked={masked} />
        </div>
      </div>

      {result.metadata.warning && (
        <div
          className="mt-3 flex items-center gap-2 text-xs"
          style={{ color: 'var(--amber)' }}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{result.metadata.warning}</span>
        </div>
      )}

      {/* Subtle strength line */}
      <div className="mt-4 h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-chip)' }}>
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${meterPct}%`,
            background: strengthGrad,
          }}
        />
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-1 items-center gap-2 sm:flex-none">
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all active:scale-[0.98] sm:flex-none sm:min-w-[144px]"
            style={{
              backgroundColor: copied ? 'var(--accent-bright)' : 'var(--accent)',
              color: 'var(--accent-on)',
            }}
          >
            {copied ? <Check className="h-4 w-4 stroke-[2.5]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Tersalin' : 'Salin'}</span>
          </button>

          <button
            type="button"
            onClick={handleRegen}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors active:scale-[0.98] sm:flex-none"
            style={{
              backgroundColor: 'var(--bg-chip)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <RefreshCw className={`h-4 w-4 ${spinning ? 'animate-spin-once' : ''}`} />
            <span>Acak Ulang</span>
          </button>
        </div>

        {/* Quiet auto-clear selector */}
        <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <Clock className="h-3 w-3" />
          <span className="hidden sm:inline">
            {countdown !== null ? `${countdown}d` : 'Hapus'}
          </span>
          <div className="flex items-center gap-0.5 rounded-lg p-0.5" style={{ backgroundColor: 'var(--bg-surface-inset)' }}>
            {CLEAR_OPTIONS.map((sec) => {
              const active = autoClearSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeAutoClear(sec)}
                  className="font-mono-code rounded-md px-1.5 py-0.5 text-[10px] transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {sec === 0 ? 'Off' : `${sec}d`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
