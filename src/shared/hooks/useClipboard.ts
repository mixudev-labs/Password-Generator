import { useCallback, useEffect, useRef, useState } from 'react';

export interface ClipboardState {
  copied: boolean;
  autoClearSeconds: number;
  countdown: number | null;
  setAutoClearSeconds: (sec: number) => void;
  copyText: (text: string, customLabel?: string) => Promise<boolean>;
}

const CLEAR_KEY = 'cipherkey_autoclear_sec';

export function useClipboard(onNotify?: (msg: string, tone?: 'success' | 'info' | 'warn') => void): ClipboardState {
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [autoClearSeconds, setAutoClearSecondsState] = useState<number>(() => {
    if (typeof window === 'undefined') return 30;
    const raw = Number(window.localStorage.getItem(CLEAR_KEY));
    return [0, 15, 30, 60].includes(raw) ? raw : 30;
  });

  const copiedTimer = useRef<number | null>(null);
  const countdownInterval = useRef<number | null>(null);
  const lastCopiedRef = useRef<string>('');

  const clearTimers = useCallback(() => {
    if (copiedTimer.current !== null) {
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = null;
    }
    if (countdownInterval.current !== null) {
      window.clearInterval(countdownInterval.current);
      countdownInterval.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setAutoClearSeconds = useCallback((sec: number) => {
    setAutoClearSecondsState(sec);
    try {
      window.localStorage.setItem(CLEAR_KEY, String(sec));
    } catch {
      // ignore
    }
  }, []);

  const copyText = useCallback(
    async (text: string, customLabel?: string): Promise<boolean> => {
      if (!text) return false;
      clearTimers();

      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }

      if (!ok) {
        try {
          const area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          ok = document.execCommand('copy');
          document.body.removeChild(area);
        } catch {
          ok = false;
        }
      }

      if (!ok) {
        onNotify?.('Gagal menyalin otomatis. Pilih teks dan salin manual.', 'warn');
        return false;
      }

      lastCopiedRef.current = text;
      setCopied(true);
      onNotify?.(
        customLabel
          ? `${customLabel} disalin ke clipboard`
          : autoClearSeconds > 0
            ? `Disalin! Auto-hapus clipboard dalam ${autoClearSeconds} dtk`
            : 'Password disalin ke clipboard',
        'success'
      );

      copiedTimer.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);

      if (autoClearSeconds > 0) {
        let remaining = autoClearSeconds;
        setCountdown(remaining);
        countdownInterval.current = window.setInterval(async () => {
          remaining -= 1;
          if (remaining <= 0) {
            if (countdownInterval.current !== null) {
              window.clearInterval(countdownInterval.current);
              countdownInterval.current = null;
            }
            setCountdown(null);
            try {
              // Clipboard APIs can be denied in background tabs; never claim clearing succeeded in that case.
              if (document.hasFocus() && navigator.clipboard?.writeText) {
                const current = await navigator.clipboard.readText?.().catch(() => lastCopiedRef.current);
                if (!current || current === lastCopiedRef.current) {
                  await navigator.clipboard.writeText('');
                  onNotify?.('Clipboard dibersihkan otomatis untuk keamanan', 'info');
                } else {
                  onNotify?.('Clipboard tidak diubah karena sudah berisi teks lain', 'info');
                }
              } else {
                onNotify?.('Auto-hapus clipboard tertunda: halaman tidak sedang aktif', 'warn');
              }
            } catch {
              onNotify?.('Browser menolak auto-hapus clipboard. Hapus clipboard secara manual.', 'warn');
            }
          } else {
            setCountdown(remaining);
          }
        }, 1000);
      } else {
        setCountdown(null);
      }

      return true;
    },
    [autoClearSeconds, clearTimers, onNotify]
  );

  return {
    copied,
    autoClearSeconds,
    countdown,
    setAutoClearSeconds,
    copyText,
  };
}
