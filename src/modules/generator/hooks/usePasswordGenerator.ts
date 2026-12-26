import { useCallback, useEffect, useMemo, useState } from 'react';
import { analyzePassword } from '@/modules/analyzer';
import {
  DEFAULT_CONFIG,
  generateByConfig,
  type GeneratedResult,
  type GeneratorConfig,
  type GeneratorMode,
  type PassphraseOptions,
  type PinOptions,
  type RandomOptions,
  type TokenOptions,
} from '@/modules/crypto';

export function usePasswordGenerator() {
  const [config, setConfig] = useState<GeneratorConfig>(DEFAULT_CONFIG);
  const [refreshKey, setRefreshKey] = useState(0);
  const [result, setResult] = useState<GeneratedResult>(() => generateByConfig(DEFAULT_CONFIG));

  const regenerateWith = useCallback((nextConfig: GeneratorConfig) => {
    try {
      const generated = generateByConfig(nextConfig);
      setResult(generated);
      setRefreshKey((k) => k + 1);
    } catch {
      // Keep previous valid result if user temporarily empties charset
    }
  }, []);

  const regenerate = useCallback(() => {
    regenerateWith(config);
  }, [config, regenerateWith]);

  const setMode = useCallback(
    (mode: GeneratorMode) => {
      setConfig((prev) => {
        const next = { ...prev, mode };
        regenerateWith(next);
        return next;
      });
    },
    [regenerateWith]
  );

  const updateRandom = useCallback(
    (patch: Partial<RandomOptions>) => {
      setConfig((prev) => {
        const next: GeneratorConfig = { ...prev, random: { ...prev.random, ...patch } };
        regenerateWith(next);
        return next;
      });
    },
    [regenerateWith]
  );

  const updatePassphrase = useCallback(
    (patch: Partial<PassphraseOptions>) => {
      setConfig((prev) => {
        const next: GeneratorConfig = { ...prev, passphrase: { ...prev.passphrase, ...patch } };
        regenerateWith(next);
        return next;
      });
    },
    [regenerateWith]
  );

  const updateToken = useCallback(
    (patch: Partial<TokenOptions>) => {
      setConfig((prev) => {
        const next: GeneratorConfig = { ...prev, token: { ...prev.token, ...patch } };
        regenerateWith(next);
        return next;
      });
    },
    [regenerateWith]
  );

  const updatePin = useCallback(
    (patch: Partial<PinOptions>) => {
      setConfig((prev) => {
        const next: GeneratorConfig = { ...prev, pin: { ...prev.pin, ...patch } };
        regenerateWith(next);
        return next;
      });
    },
    [regenerateWith]
  );

  // Ensure initial render refreshes cleanly if needed
  useEffect(() => {
    // intentionally empty — initial state already generated via CSPRNG
  }, []);

  const analysis = useMemo(
    () => analyzePassword(result.value, result.metadata.theoreticalBits),
    [result.value, result.metadata.theoreticalBits]
  );

  return {
    config,
    result,
    analysis,
    refreshKey,
    setMode,
    updateRandom,
    updatePassphrase,
    updateToken,
    updatePin,
    regenerate,
  };
}
