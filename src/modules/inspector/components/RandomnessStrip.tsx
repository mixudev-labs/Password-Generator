interface RandomnessStripProps {
  points: number[];
  uniformityScore: number;
}

/**
 * Calm matte randomness spectrum visualizing character energy distribution
 * across the password without harsh neon glow or text clutter.
 */
export function RandomnessStrip({ points, uniformityScore }: RandomnessStripProps) {
  const bars = points.length > 0 ? points : Array.from({ length: 24 }, () => 14);
  const isEmpty = points.length === 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
          Spektrum keacakan
        </span>
        {!isEmpty && (
          <span
            className="font-mono-code text-[11px] tabular-nums"
            style={{ color: 'var(--text-muted)' }}
          >
            {uniformityScore}% merata
          </span>
        )}
      </div>

      <div
        className="flex h-11 items-end gap-[2.5px] rounded-xl border px-2.5 py-2"
        style={{
          backgroundColor: 'var(--bg-surface-inset)',
          borderColor: 'var(--border-subtle)',
        }}
        role="img"
        aria-label={isEmpty ? 'Belum ada data spektrum' : `Spektrum keacakan dengan tingkat kemerataan ${uniformityScore} persen`}
      >
        {bars.map((pt, idx) => {
          const color = isEmpty
            ? 'var(--bg-chip)'
            : pt >= 74
              ? 'var(--accent)'
              : pt >= 46
                ? 'var(--cyan)'
                : 'var(--text-muted)';

          return (
            <div
              key={idx}
              className="flex-1 rounded-[2px] transition-all duration-300 ease-out"
              style={{
                height: `${pt}%`,
                backgroundColor: color,
                opacity: isEmpty ? 0.55 : 0.42 + (pt / 100) * 0.5,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
