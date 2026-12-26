import type { GeneratorMode } from '@/modules/crypto';

interface ModeTabsProps {
  mode: GeneratorMode;
  onChange: (mode: GeneratorMode) => void;
}

const MODES: { id: GeneratorMode; label: string }[] = [
  { id: 'random', label: 'Acak' },
  { id: 'passphrase', label: 'Passphrase' },
  { id: 'token', label: 'Token / Key' },
  { id: 'pin', label: 'PIN' },
];

export function ModeTabs({ mode, onChange }: ModeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Mode generator"
      className="inline-flex w-full rounded-xl border p-1 sm:w-auto"
      style={{
        backgroundColor: 'var(--bg-surface-inset)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {MODES.map(({ id, label }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className="flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:flex-none sm:px-4"
            style={{
              backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
              color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
