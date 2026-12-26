import type { PinOptions } from '@/modules/crypto';
import { Slider } from '@/shared/components/Slider';
import { Toggle } from '@/shared/components/Toggle';

interface PinConfigProps {
  options: PinOptions;
  onChange: (patch: Partial<PinOptions>) => void;
}

export function PinConfig({ options, onChange }: PinConfigProps) {
  return (
    <div className="space-y-5">
      <Slider
        label="Jumlah digit"
        value={options.length}
        valueLabel={`${options.length} digit`}
        min={4}
        max={32}
        onChange={(length) => onChange({ length })}
        marks={[
          { value: 4, label: '4' },
          { value: 6, label: '6' },
          { value: 8, label: '8' },
          { value: 12, label: '12' },
          { value: 16, label: '16' },
          { value: 24, label: '24' },
          { value: 32, label: '32' },
        ]}
      />

      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle
          checked={options.noSequential}
          onChange={(noSequential) => onChange({ noSequential })}
          label="Anti-urutan (123 / 987)"
        />
        <Toggle
          checked={options.noRepeats}
          onChange={(noRepeats) => onChange({ noRepeats })}
          label="Anti-angka kembar"
        />
      </div>
    </div>
  );
}
