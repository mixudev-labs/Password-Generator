interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  label: string;
  valueLabel?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  marks?: { value: number; label: string }[];
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  label,
  valueLabel,
  onChange,
  disabled,
  marks,
}: SliderProps) {
  const percent = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className={disabled ? 'pointer-events-none opacity-45' : ''}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </label>
        <span
          className="font-mono-code text-xs font-semibold tabular-nums"
          style={{ color: 'var(--text-primary)' }}
        >
          {valueLabel ?? value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vault-slider"
        style={{
          background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${percent}%, var(--bg-chip) ${percent}%, var(--bg-chip) 100%)`,
        }}
      />
      {marks && marks.length > 0 && (
        <div className="mt-1.5 flex items-center justify-between text-[11px]">
          {marks.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onChange(m.value)}
              className="font-mono-code px-1 py-0.5 transition-colors"
              style={{
                color: value === m.value ? 'var(--accent-bright)' : 'var(--text-muted)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
