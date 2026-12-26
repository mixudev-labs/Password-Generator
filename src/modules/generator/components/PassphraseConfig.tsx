import { getWordlist, resolvePassphraseWordCount, type PassphraseCase, type PassphraseLanguage, type PassphraseOptions } from '@/modules/crypto';
import { Slider } from '@/shared/components/Slider';
import { Toggle } from '@/shared/components/Toggle';
import { BitPresetSelector } from './BitPresetSelector';

interface PassphraseConfigProps {
  options: PassphraseOptions;
  onChange: (patch: Partial<PassphraseOptions>) => void;
}

const SEPARATORS = [
  { label: '-', value: '-' },
  { label: '.', value: '.' },
  { label: '_', value: '_' },
  { label: 'Spasi', value: ' ' },
  { label: '/', value: '/' },
  { label: 'Rapat', value: '' },
];

const LANGUAGES: { id: PassphraseLanguage; label: string }[] = [
  { id: 'mix', label: 'ID + EN' },
  { id: 'id', label: 'Indonesia' },
  { id: 'en', label: 'English' },
];

const CASINGS: { id: PassphraseCase; label: string }[] = [
  { id: 'title', label: 'Title' },
  { id: 'lower', label: 'kecil' },
  { id: 'upper', label: 'BESAR' },
  { id: 'random', label: 'Acak' },
];

export function PassphraseConfig({ options, onChange }: PassphraseConfigProps) {
  const words = getWordlist(options.language);
  const resolvedWords = resolvePassphraseWordCount(options);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-lg border p-0.5"
          style={{
            backgroundColor: 'var(--bg-surface-inset)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {[
            { id: 'bits' as const, label: 'Target Bit' },
            { id: 'length' as const, label: 'Jumlah Kata' },
          ].map((tab) => {
            const active = options.lengthMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange({ lengthMode: tab.id })}
                className="rounded-md px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--bg-chip)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {words.length.toLocaleString('id-ID')} kata
          {options.lengthMode === 'bits' ? ` → ${resolvedWords} kata` : ''}
        </span>
      </div>

      {options.lengthMode === 'bits' ? (
        <BitPresetSelector
          value={options.targetBits}
          onChange={(targetBits) => onChange({ targetBits })}
        />
      ) : (
        <Slider
          label="Jumlah Kata"
          value={options.wordCount}
          valueLabel={`${options.wordCount} kata`}
          min={4}
          max={20}
          onChange={(wordCount) => onChange({ wordCount })}
          marks={[
            { value: 4, label: '4' },
            { value: 8, label: '8' },
            { value: 12, label: '12' },
            { value: 16, label: '16' },
            { value: 20, label: '20' },
          ]}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Bahasa
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {LANGUAGES.map((l) => {
              const active = options.language === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onChange({ language: l.id })}
                  className="rounded-lg border py-2 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-inset)',
                    borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Kapitalisasi
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {CASINGS.map((c) => {
              const active = options.casing === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChange({ casing: c.id })}
                  className="rounded-lg border py-2 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-inset)',
                    borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Pemisah
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {SEPARATORS.map((sep) => {
            const active = options.separator === sep.value;
            return (
              <button
                key={sep.label}
                type="button"
                onClick={() => onChange({ separator: sep.value })}
                className="font-mono-code rounded-lg border py-2 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-inset)',
                  borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                }}
              >
                {sep.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle
          checked={options.includeNumber}
          onChange={(includeNumber) => onChange({ includeNumber })}
          label="Sisipkan angka"
        />
        <Toggle
          checked={options.includeSymbol}
          onChange={(includeSymbol) => onChange({ includeSymbol })}
          label="Sisipkan simbol"
        />
      </div>
    </div>
  );
}
