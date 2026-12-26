import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { buildRandomPools, resolveRandomLength, type RandomOptions } from '@/modules/crypto';
import { Slider } from '@/shared/components/Slider';
import { Toggle } from '@/shared/components/Toggle';
import { BitPresetSelector } from './BitPresetSelector';

interface RandomConfigProps {
  options: RandomOptions;
  onChange: (patch: Partial<RandomOptions>) => void;
}

export function RandomConfig({ options, onChange }: RandomConfigProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { combined } = buildRandomPools(options);
  const resolvedLength = resolveRandomLength(options, Math.max(2, combined.length));
  const activeCount = [
    options.uppercase,
    options.lowercase,
    options.numbers,
    options.symbols,
  ].filter(Boolean).length;

  const canDisable = (isCurrentlyOn: boolean) => {
    if (!isCurrentlyOn) return false;
    return activeCount <= 1 && options.customInclude.trim().length === 0;
  };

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
            { id: 'length' as const, label: 'Panjang' },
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
          {combined.length} simbol
          {options.lengthMode === 'bits' ? ` → ${resolvedLength} kar.` : ''}
        </span>
      </div>

      {options.lengthMode === 'bits' ? (
        <BitPresetSelector
          value={options.targetBits}
          onChange={(targetBits) => onChange({ targetBits })}
        />
      ) : (
        <Slider
          label="Panjang Password"
          value={options.length}
          valueLabel={`${options.length} kar.`}
          min={6}
          max={128}
          onChange={(length) => onChange({ length })}
          marks={[
            { value: 8, label: '8' },
            { value: 16, label: '16' },
            { value: 24, label: '24' },
            { value: 32, label: '32' },
            { value: 64, label: '64' },
            { value: 128, label: '128' },
          ]}
        />
      )}

      <div>
        <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Karakter
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle
            checked={options.uppercase}
            disabled={canDisable(options.uppercase)}
            onChange={(uppercase) => onChange({ uppercase })}
            label="Huruf besar (A–Z)"
          />
          <Toggle
            checked={options.lowercase}
            disabled={canDisable(options.lowercase)}
            onChange={(lowercase) => onChange({ lowercase })}
            label="Huruf kecil (a–z)"
          />
          <Toggle
            checked={options.numbers}
            disabled={canDisable(options.numbers)}
            onChange={(numbers) => onChange({ numbers })}
            label="Angka (0–9)"
          />
          <Toggle
            checked={options.symbols}
            disabled={canDisable(options.symbols)}
            onChange={(symbols) => onChange({ symbols })}
            label="Simbol (!@#$...)"
          />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle
          checked={options.excludeAmbiguous}
          onChange={(excludeAmbiguous) => onChange({ excludeAmbiguous })}
          label="Hindari mirip (0 O 1 l I)"
        />
        <Toggle
          checked={options.noSequential}
          onChange={(noSequential) => onChange({ noSequential })}
          label="Anti-berurutan (abc / 123)"
        />
        <Toggle
          checked={options.noDuplicates}
          onChange={(noDuplicates) => onChange({ noDuplicates })}
          label="Tanpa duplikat"
        />
        <Toggle
          checked={options.requireEachSelected}
          onChange={(requireEachSelected) => onChange({ requireEachSelected })}
          label="Wajib tiap kategori"
        />
      </div>

      <div className="border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between py-1 text-left text-xs font-medium transition-colors"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>Opsi lanjutan</span>
          {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showAdvanced && (
          <div className="mt-3 space-y-3 animate-fade-up">
            <div className="grid gap-2 sm:grid-cols-2">
              <Toggle
                checked={options.urlSafeOnly}
                disabled={!options.symbols}
                onChange={(urlSafeOnly) =>
                  onChange({
                    urlSafeOnly,
                    extendedSymbols: urlSafeOnly ? false : options.extendedSymbols,
                  })
                }
                label="Aman URL & CLI"
              />
              <Toggle
                checked={options.extendedSymbols}
                disabled={!options.symbols || options.urlSafeOnly}
                onChange={(extendedSymbols) => onChange({ extendedSymbols })}
                label="Simbol extended"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Tambah karakter
                </label>
                <input
                  type="text"
                  value={options.customInclude}
                  onChange={(e) => onChange({ customInclude: e.target.value })}
                  placeholder="§±°"
                  className="font-mono-code w-full rounded-lg border px-3 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-inset)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Kecualikan karakter
                </label>
                <input
                  type="text"
                  value={options.customExclude}
                  onChange={(e) => onChange({ customExclude: e.target.value })}
                  placeholder={'{}[]"\''}
                  className="font-mono-code w-full rounded-lg border px-3 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-inset)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
