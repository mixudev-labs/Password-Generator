import { Copy, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PasswordTokens } from '@/shared/components/PasswordTokens';
import { Toggle } from '@/shared/components/Toggle';
import { formatBits, formatRelativeTime, modeLabel } from '@/shared/utils/format';
import type { HistoryEntry } from '../types';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  persistEnabled: boolean;
  onTogglePersist: (enabled: boolean) => void;
  onCopy: (value: string, label?: string) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryPanel({
  entries,
  persistEnabled,
  onTogglePersist,
  onCopy,
  onRemove,
  onClearAll,
}: HistoryPanelProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <div className="vault-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Riwayat
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              {persistEnabled ? 'Disimpan di browser ini.' : 'Hanya sesi aktif (RAM).'}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'transparent',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{revealed ? 'Tutup' : 'Lihat'}</span>
            </button>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'transparent',
                  color: 'var(--danger)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus semua</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <Toggle
            checked={persistEnabled}
            onChange={onTogglePersist}
            label="Simpan riwayat di perangkat ini"
          />
        </div>

        {entries.length === 0 ? (
          <p className="py-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            Belum ada riwayat. Password yang disalin akan muncul di sini.
          </p>
        ) : (
          <div
            className="mt-4 divide-y rounded-xl border"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-inset)' }}
          >
            {entries.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3.5 py-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-mono-code break-all text-xs font-medium sm:text-sm">
                    <PasswordTokens value={item.value} masked={!revealed} colorize />
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <span>{modeLabel(item.mode)}</span>
                    <span>·</span>
                    <span className="font-mono-code tabular-nums">{formatBits(item.bits)}</span>
                    <span>·</span>
                    <span>{formatRelativeTime(item.createdAt)}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onCopy(item.value, modeLabel(item.mode))}
                    aria-label="Salin"
                    className="flex h-8 w-8 items-center justify-center rounded-lg opacity-70 transition-opacity hover:opacity-100"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label="Hapus"
                    className="flex h-8 w-8 items-center justify-center rounded-lg opacity-50 transition-opacity hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
