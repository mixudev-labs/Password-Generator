import { Check, Copy, RefreshCw } from 'lucide-react';
import type { PasswordAnalysis } from '@/modules/analyzer';
import type {
  GeneratedResult,
  GeneratorConfig,
  GeneratorMode,
  PassphraseOptions,
  PinOptions,
  RandomOptions,
  TokenOptions,
} from '@/modules/crypto';
import { StrengthPanel } from '@/modules/inspector';
import { ModeTabs } from './ModeTabs';
import { PassphraseConfig } from './PassphraseConfig';
import { PasswordDisplay } from './PasswordDisplay';
import { PinConfig } from './PinConfig';
import { RandomConfig } from './RandomConfig';
import { TokenConfig } from './TokenConfig';

interface GeneratorWorkspaceProps {
  config: GeneratorConfig;
  result: GeneratedResult;
  analysis: PasswordAnalysis;
  refreshKey: number;
  copied: boolean;
  countdown: number | null;
  autoClearSeconds: number;
  userEntropyBits: number;
  onSetMode: (mode: GeneratorMode) => void;
  onUpdateRandom: (patch: Partial<RandomOptions>) => void;
  onUpdatePassphrase: (patch: Partial<PassphraseOptions>) => void;
  onUpdateToken: (patch: Partial<TokenOptions>) => void;
  onUpdatePin: (patch: Partial<PinOptions>) => void;
  onRegenerate: () => void;
  onCopy: () => void;
  onChangeAutoClear: (sec: number) => void;
  onOpenEntropy: () => void;
}

export function GeneratorWorkspace({
  config,
  result,
  analysis,
  refreshKey,
  copied,
  countdown,
  autoClearSeconds,
  onSetMode,
  onUpdateRandom,
  onUpdatePassphrase,
  onUpdateToken,
  onUpdatePin,
  onRegenerate,
  onCopy,
  onChangeAutoClear,
}: GeneratorWorkspaceProps) {
  return (
    <div className="space-y-5 animate-fade-up">
      {/* Mode Switcher */}
      <div className="flex items-center justify-between">
        <ModeTabs mode={config.mode} onChange={onSetMode} />
      </div>

      {/* Balanced Split Grid */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <PasswordDisplay
            result={result}
            analysis={analysis}
            copied={copied}
            countdown={countdown}
            autoClearSeconds={autoClearSeconds}
            refreshKey={refreshKey}
            onCopy={onCopy}
            onRegenerate={onRegenerate}
            onChangeAutoClear={onChangeAutoClear}
          />

          <section className="vault-card rounded-2xl p-5 sm:p-6" aria-label="Pengaturan">
            {config.mode === 'random' && (
              <RandomConfig options={config.random} onChange={onUpdateRandom} />
            )}
            {config.mode === 'passphrase' && (
              <PassphraseConfig options={config.passphrase} onChange={onUpdatePassphrase} />
            )}
            {config.mode === 'token' && (
              <TokenConfig options={config.token} onChange={onUpdateToken} />
            )}
            {config.mode === 'pin' && (
              <PinConfig options={config.pin} onChange={onUpdatePin} />
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-[76px] lg:col-span-4">
          <StrengthPanel analysis={analysis} metadata={result.metadata} />
        </div>
      </div>

      {/* Mobile Sticky Bottom Actions */}
      <div
        className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t px-4 pt-2.5 backdrop-blur-md lg:hidden"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
        }}
      >
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Acak</span>
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: copied ? 'var(--accent-bright)' : 'var(--accent)',
              color: 'var(--accent-on)',
            }}
          >
            {copied ? <Check className="h-4 w-4 stroke-[2.5]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Tersalin' : 'Salin'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
