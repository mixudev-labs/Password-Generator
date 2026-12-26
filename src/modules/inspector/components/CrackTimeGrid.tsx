import type { CrackScenario } from '@/modules/analyzer';

interface CrackTimeGridProps {
  scenarios: CrackScenario[];
}

const SHORT_LABELS: Record<string, string> = {
  'online-slow': 'Online terbatas',
  'online-fast': 'Online cepat',
  'gpu-rig': 'Klaster GPU',
  supercomputer: 'Superkomputer',
};

export function CrackTimeGrid({ scenarios }: CrackTimeGridProps) {
  return (
    <div>
      <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        Estimasi waktu retas
      </div>
      <p className="mb-2 text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        Teoritis untuk tebakan uniform; hasil nyata bergantung pada algoritma hash, rate limit, dan konfigurasi server.
      </p>
      <div className="divide-y rounded-xl border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-inset)' }}>
        {scenarios.map((sc) => {
          const isSafe = sc.log10Seconds >= 9;
          const isWarn = sc.log10Seconds >= 5 && sc.log10Seconds < 9;
          const toneColor = isSafe ? 'var(--accent-bright)' : isWarn ? 'var(--amber)' : 'var(--danger)';

          return (
            <div
              key={sc.id}
              title={sc.sublabel}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>
                {SHORT_LABELS[sc.id] ?? sc.label}
              </span>
              <span className="font-mono-code font-semibold tabular-nums" style={{ color: toneColor }}>
                {sc.displayTime}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
