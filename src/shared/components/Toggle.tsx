interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  badge?: string;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40"
      style={{
        backgroundColor: checked ? 'var(--bg-surface-hover)' : 'transparent',
        borderColor: checked ? 'var(--border-strong)' : 'var(--border-subtle)',
      }}
    >
      <div className="min-w-0 flex-1">
        <span
          className="block text-[13px] font-medium leading-tight"
          style={{ color: checked ? 'var(--text-primary)' : 'var(--text-secondary)' }}
        >
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {description}
          </span>
        )}
      </div>
      <span
        aria-hidden="true"
        className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200"
        style={{
          backgroundColor: checked ? 'var(--accent)' : 'var(--bg-chip-hover)',
        }}
      >
        <span
          className="inline-block h-3.5 w-3.5 rounded-full bg-white/95 shadow-sm transition-transform duration-200"
          style={{
            transform: checked ? 'translateX(19px)' : 'translateX(3px)',
          }}
        />
      </span>
    </button>
  );
}
