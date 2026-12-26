import { useCallback, useEffect, useState } from 'react';
import type { GeneratedResult } from '@/modules/crypto';
import type { HistoryEntry } from '../types';

const STORAGE_KEY = 'cipherkey_history_items';
const PERSIST_KEY = 'cipherkey_history_persist';
const MAX_ITEMS = 60;

export function usePasswordHistory() {
  const [persistEnabled, setPersistEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(PERSIST_KEY) === 'true';
  });

  const [entries, setEntries] = useState<HistoryEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    if (window.localStorage.getItem(PERSIST_KEY) !== 'true') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(PERSIST_KEY, persistEnabled ? 'true' : 'false');
      if (persistEnabled) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ITEMS)));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [entries, persistEnabled]);

  const addEntry = useCallback((result: GeneratedResult, label?: string) => {
    if (!result.value) return;
    setEntries((prev) => {
      if (prev.length > 0 && prev[0].value === result.value) return prev;
      const item: HistoryEntry = {
        id: `${result.createdAt}-${globalThis.crypto?.randomUUID?.() ?? `${prev.length}-${result.value.length}`}`,
        value: result.value,
        mode: result.metadata.mode,
        bits: result.metadata.theoreticalBits,
        length: result.metadata.length,
        label,
        createdAt: result.createdAt,
      };
      return [item, ...prev].slice(0, MAX_ITEMS);
    });
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateLabel = useCallback((id: string, label: string) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  }, []);

  const clearAll = useCallback(() => {
    setEntries([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setPersistEnabled = useCallback((enabled: boolean) => {
    setPersistEnabledState(enabled);
  }, []);

  return {
    entries,
    persistEnabled,
    setPersistEnabled,
    addEntry,
    removeEntry,
    updateLabel,
    clearAll,
  };
}
