import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { PasswordAnalysis } from '@/modules/analyzer';
import type { GenerationMetadata } from '@/modules/crypto';
import { formatBits, strengthColor, strengthGradient } from '@/shared/utils/format';
import { CompositionBar } from './CompositionBar';
import { CrackTimeGrid } from './CrackTimeGrid';
import { RandomnessStrip } from './RandomnessStrip';

interface StrengthPanelProps {
  analysis: PasswordAnalysis;
  metadata?: GenerationMetadata;
}

export function StrengthPanel({ analysis, metadata }: StrengthPanelProps) {
  const color = strengthColor(analysis.level);
  const gradient = strengthGradient(analysis.level);
  const entropyMeterPct = Math.min(100, Math.max(2, (analysis.effectiveEntropyBits / 256) * 100));

  return (
    <aside className="vault-card flex flex-col gap-5 rounded-2xl p-5">
      {/* Main strength readout */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-bold" style={{ color }}>
            {analysis.levelLabel}
          </span>
          <span className="font-mono-code text-lg font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {Number.isInteger(analysis.effectiveEntropyBits)
              ? analysis.effectiveEntropyBits
              : analysis.effectiveEntropyBits.toFixed(1)}
            <span className="ml-1 text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
              bit
            </span>
          </span>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-chip)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${entropyMeterPct}%`, background: gradient }}
          />
        </div>
      </div>

      <RandomnessStrip points={analysis.bitPoints} uniformityScore={analysis.uniformityScore} />

      <CrackTimeGrid scenarios={analysis.crackScenarios} />

      <CompositionBar composition={analysis.composition} />

      {/* Minimal Audit Notes */}
      <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
        {analysis.findings.map((f) => {
          const isGood = f.severity === 'good';
          const isBad = f.severity === 'bad';
          const icon = isGood ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-bright)' }} />
          ) : isBad ? (
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--danger)' }} />
          ) : (
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--amber)' }} />
          );

          return (
            <div key={f.id} className="flex items-start gap-2 text-xs leading-relaxed">
              {icon}
              <div className="min-w-0 flex-1">
                <span className="font-medium" style={{ color: isGood ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                  {isGood ? 'Bebas pola umum & siap dipakai.' : f.title}
                </span>
                {f.bitPenalty > 0 && (
                  <span className="font-mono-code ml-1.5 text-[10px]" style={{ color: isBad ? 'var(--danger)' : 'var(--amber)' }}>
                    -{f.bitPenalty}b
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle technical footer */}
      {metadata && (
        <div
          className="font-mono-code flex items-center justify-between border-t pt-3 text-[10px]"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          <span>Ruang {metadata.poolSize.toLocaleString('id-ID')}</span>
          <span>Shannon {formatBits(analysis.shannonEntropyBits)}</span>
        </div>
      )}
    </aside>
  );
}
