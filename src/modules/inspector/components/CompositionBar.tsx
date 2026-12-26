import type { CharacterComposition } from '@/modules/analyzer';

interface CompositionBarProps {
  composition: CharacterComposition;
}

export function CompositionBar({ composition }: CompositionBarProps) {
  const total = Math.max(1, composition.length);
  const segments = [
    { label: 'Besar', count: composition.uppercase, swatch: 'var(--char-upper)' },
    { label: 'Kecil', count: composition.lowercase, swatch: '#7e8694' },
    { label: 'Angka', count: composition.numbers, swatch: 'var(--char-number)' },
    { label: 'Simbol', count: composition.symbols, swatch: 'var(--char-symbol)' },
  ];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
          Komposisi
        </span>
        <span className="font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {composition.uniqueCount}/{composition.length} unik
        </span>
      </div>

      <div
        className="flex h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--bg-chip)' }}
      >
        {segments.map((seg) =>
          seg.count > 0 ? (
            <div
              key={seg.label}
              title={`${seg.label}: ${seg.count}`}
              className="h-full transition-all duration-300"
              style={{
                width: `${(seg.count / total) * 100}%`,
                backgroundColor: seg.swatch,
              }}
            />
          ) : null
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
        {segments.map((seg) => (
          <span
            key={seg.label}
            className="inline-flex items-center gap-1.5"
            style={{ opacity: seg.count > 0 ? 1 : 0.4 }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.swatch }} />
            <span style={{ color: 'var(--text-muted)' }}>{seg.label}</span>
            <span className="font-mono-code font-medium tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {seg.count}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
