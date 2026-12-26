import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { analyzePassword } from '@/modules/analyzer';
import { StrengthPanel } from './StrengthPanel';

export function PasswordAuditor() {
  const [candidate, setCandidate] = useState('');
  const [showText, setShowText] = useState(true);

  const analysis = useMemo(() => analyzePassword(candidate), [candidate]);

  return (
    <div className="grid items-start gap-5 animate-fade-up lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="vault-card rounded-2xl p-5 sm:p-6">
          <h1 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Uji Kekuatan Password
          </h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            Cek entropi & pola mudah ditebak. Tidak dikirim ke mana pun.
          </p>

          <div className="relative mt-4">
            <input
              id="audit-input"
              type={showText ? 'text' : 'password'}
              value={candidate}
              onChange={(e) => setCandidate(e.target.value)}
              placeholder="Tempel atau ketik password..."
              autoComplete="off"
              spellCheck={false}
              className="font-mono-code w-full rounded-xl border py-3.5 pl-4 pr-20 text-sm outline-none sm:text-base"
              style={{
                backgroundColor: 'var(--bg-surface-inset)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
              {candidate && (
                <button
                  type="button"
                  onClick={() => setCandidate('')}
                  aria-label="Hapus"
                  className="rounded-lg p-2 opacity-60 transition-opacity hover:opacity-100"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowText((v) => !v)}
                aria-label={showText ? 'Sembunyikan' : 'Tampilkan'}
                className="rounded-lg p-2 opacity-60 transition-opacity hover:opacity-100"
                style={{ color: 'var(--text-secondary)' }}
              >
                {showText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Password2026!', value: 'Password2026!' },
              { label: 'Qwerty123456!', value: 'Qwerty123456!' },
              { label: 'Contoh kuat', value: 'vK9#mP2$xL7@qW4!nR8*' },
            ].map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setCandidate(sample.value)}
                className="rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface-inset)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4">
        <StrengthPanel analysis={analysis} />
      </div>
    </div>
  );
}
