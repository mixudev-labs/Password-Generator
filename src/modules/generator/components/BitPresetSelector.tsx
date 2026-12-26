import { BIT_PRESETS, type BitTarget } from '@/modules/crypto';

interface BitPresetSelectorProps {
  value: BitTarget;
  onChange: (bits: BitTarget) => void;
  title?: string;
}

export function BitPresetSelector({
  value,
  onChange,
  title = 'Kekuatan (bit)',
}: BitPresetSelectorProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {title}
        </span>
        <span className="font-mono-code text-xs font-semibold tabular-nums" style={{ color: 'var(--accent-bright)' }}>
          {value} bit
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
        {BIT_PRESETS.map((preset) => {
          const active = value === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onChange(preset.value)}
              className="font-mono-code rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-inset)',
                borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
              }}
            >
              {preset.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
