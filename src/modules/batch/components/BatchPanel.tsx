import { Copy, Download, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { generateByConfig, type GeneratedResult, type GeneratorConfig } from '@/modules/crypto';
import { PasswordTokens } from '@/shared/components/PasswordTokens';
import { formatBits, modeLabel } from '@/shared/utils/format';
import { downloadTextFile, formatBatchExport, type ExportFormat } from '../utils/exporter';

interface BatchPanelProps {
  config: GeneratorConfig;
  onCopy: (text: string, label?: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warn') => void;
}

const COUNTS = [5, 10, 20, 30, 50];

export function BatchPanel({ config, onCopy, onNotify }: BatchPanelProps) {
  const [count, setCount] = useState(10);
  const [seedTick, setSeedTick] = useState(0);
  const [masked, setMasked] = useState(false);

  const items = useMemo<GeneratedResult[]>(() => {
    void seedTick;
    const list: GeneratedResult[] = [];
    for (let i = 0; i < count; i++) {
      try {
        list.push(generateByConfig(config));
      } catch {
        break;
      }
    }
    return list;
  }, [config, count, seedTick]);

  const handleExport = (format: ExportFormat) => {
    if (items.length === 0) return;
    const content = formatBatchExport(items, format);
    const mime =
      format === 'json'
        ? 'application/json;charset=utf-8'
        : format === 'csv'
          ? 'text/csv;charset=utf-8'
          : 'text/plain;charset=utf-8';
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadTextFile(content, `cipherkey-${config.mode}-${stamp}.${format}`, mime);
    onNotify(`Diekspor ke .${format.toUpperCase()}`, 'success');
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <div className="vault-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Batch Generator
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              {modeLabel(config.mode)}
              {items[0] ? ` · ${formatBits(items[0].metadata.theoreticalBits)}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSeedTick((t) => t + 1)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-on)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Acak</span>
          </button>
        </div>

        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border p-2.5"
          style={{ backgroundColor: 'var(--bg-surface-inset)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-1">
            {COUNTS.map((c) => {
              const active = count === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCount(c)}
                  className="font-mono-code rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMasked((m) => !m)}
              aria-label={masked ? 'Tampilkan' : 'Sembunyikan'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'transparent',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {masked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onCopy(formatBatchExport(items, 'txt'), `${items.length} item`)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'transparent',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Salin semua</span>
            </button>
            {(['txt', 'csv', 'json'] as ExportFormat[]).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => handleExport(fmt)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium uppercase"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Download className="h-3 w-3" />
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div
          className="mt-4 divide-y rounded-xl border"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-inset)' }}
        >
          {items.map((item, idx) => (
            <div
              key={`${seedTick}-${idx}`}
              className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="font-mono-code w-5 shrink-0 text-right text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {idx + 1}
              </span>
              <div className="font-mono-code min-w-0 flex-1 break-all text-xs font-medium sm:text-sm">
                <PasswordTokens value={item.value} masked={masked} colorize />
              </div>
              <button
                type="button"
                onClick={() => onCopy(item.value, `#${idx + 1}`)}
                aria-label={`Salin ${idx + 1}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-60 transition-opacity hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
