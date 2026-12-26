import type { TokenFormat, TokenOptions } from '@/modules/crypto';
import { Slider } from '@/shared/components/Slider';
import { BitPresetSelector } from './BitPresetSelector';

interface TokenConfigProps {
  options: TokenOptions;
  onChange: (patch: Partial<TokenOptions>) => void;
}

const FORMATS: { id: TokenFormat; label: string }[] = [
  { id: 'base64url', label: 'Base64URL' },
  { id: 'base64', label: 'Base64' },
  { id: 'hex', label: 'Hex' },
  { id: 'hex-upper', label: 'HEX' },
  { id: 'base32', label: 'Base32' },
  { id: 'base58', label: 'Base58' },
  { id: 'api-key', label: 'API Key' },
  { id: 'grouped', label: 'Recovery Key' },
  { id: 'uuid', label: 'UUID v4' },
];

export function TokenConfig({ options, onChange }: TokenConfigProps) {
  const isUuid = options.format === 'uuid';

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Format
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {FORMATS.map((fmt) => {
            const active = options.format === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onChange({ format: fmt.id })}
                className="font-mono-code rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-inset)',
                  borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-bright)' : 'var(--text-secondary)',
                }}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>
      </div>

      {!isUuid && (
        <BitPresetSelector
          title="Ukuran kunci (bit)"
          value={options.targetBits}
          onChange={(targetBits) => onChange({ targetBits })}
        />
      )}

      {options.format === 'api-key' && (
        <div>
          <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Prefix
          </label>
          <input
            type="text"
            value={options.apiPrefix}
            onChange={(e) => onChange({ apiPrefix: e.target.value })}
            placeholder="ck_live"
            maxLength={20}
            className="font-mono-code w-full rounded-lg border px-3 py-2 text-sm outline-none sm:max-w-[220px]"
            style={{
              backgroundColor: 'var(--bg-surface-inset)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      )}

      {options.format === 'grouped' && (
        <Slider
          label="Karakter per blok"
          value={options.groupSize}
          valueLabel={`${options.groupSize}`}
          min={3}
          max={8}
          onChange={(groupSize) => onChange({ groupSize })}
        />
      )}
    </div>
  );
}
