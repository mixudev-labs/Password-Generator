import { History, Layers, Moon, ShieldCheck, ShieldQuestion, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '@/app/providers/useTheme';

export type AppTab = 'generator' | 'batch' | 'audit' | 'history';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  historyCount: number;
  userEntropyBits: number;
  onOpenEntropy: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'generator', label: 'Generator', icon: Sparkles },
  { id: 'batch', label: 'Batch', icon: Layers },
  { id: 'audit', label: 'Uji', icon: ShieldQuestion },
  { id: 'history', label: 'Riwayat', icon: History },
];

export function Header({
  activeTab,
  onTabChange,
  historyCount,
  userEntropyBits,
  onOpenEntropy,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
      }}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Minimal Brand */}
        <button
          type="button"
          onClick={() => onTabChange('generator')}
          className="flex items-center gap-2 text-left"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-bright)',
            }}
          >
            <ShieldCheck className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[15px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            CipherKey
          </span>
        </button>

        {/* Clean Desktop Nav */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 rounded-full p-1 md:flex"
          style={{ backgroundColor: 'var(--bg-surface-inset)', border: '1px solid var(--border-subtle)' }}
        >
          {NAV_ITEMS.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <span>{label}</span>
                {id === 'history' && historyCount > 0 && (
                  <span
                    className="font-mono-code text-[10px] tabular-nums"
                    style={{ color: active ? 'var(--accent-bright)' : 'var(--text-muted)' }}
                  >
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenEntropy}
            title="Aduk entropi manual (E)"
            aria-label="Aduk entropi manual"
            className="flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: userEntropyBits > 0 ? 'var(--accent-soft)' : 'transparent',
              borderColor: userEntropyBits > 0 ? 'var(--border-accent)' : 'var(--border-subtle)',
              color: userEntropyBits > 0 ? 'var(--accent-bright)' : 'var(--text-secondary)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-mono-code hidden text-[11px] tabular-nums sm:inline">
              {userEntropyBits > 0 ? `+${userEntropyBits}b` : 'Entropi'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
            title={theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
            style={{
              backgroundColor: 'transparent',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Clean Mobile Nav */}
      <nav
        aria-label="Navigasi seluler"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t px-4 py-2 md:hidden"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {id === 'history' && historyCount > 0 && (
                <span className="font-mono-code text-[10px]" style={{ color: 'var(--accent-bright)' }}>
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
