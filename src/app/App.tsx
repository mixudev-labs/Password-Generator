import { useCallback, useEffect, useRef, useState } from 'react';
import { BatchPanel } from '@/modules/batch';
import { entropyPool, type EntropyPoolState } from '@/modules/crypto';
import { EntropyMixerModal, GeneratorWorkspace, usePasswordGenerator } from '@/modules/generator';
import { HistoryPanel, usePasswordHistory } from '@/modules/history';
import { PasswordAuditor } from '@/modules/inspector';
import { Footer } from '@/shared/components/Footer';
import { Header, type AppTab } from '@/shared/components/Header';
import { Toast, type ToastItem } from '@/shared/components/Toast';
import { useClipboard } from '@/shared/hooks/useClipboard';
import { ThemeProvider } from './providers/ThemeProvider';

function AppShell() {
  const [activeTab, setActiveTab] = useState<AppTab>('generator');
  const [entropyOpen, setEntropyOpen] = useState(false);
  const [poolState, setPoolState] = useState<EntropyPoolState>(() => entropyPool.getState());
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((message: string, tone: 'success' | 'info' | 'warn' = 'success') => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const generator = usePasswordGenerator();
  const history = usePasswordHistory();
  const clipboard = useClipboard(notify);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const handleCopyCurrent = useCallback(async () => {
    const ok = await clipboard.copyText(generator.result.value);
    if (ok) {
      history.addEntry(generator.result);
    }
  }, [clipboard, generator.result, history]);

  const handleCopyAny = useCallback(
    async (text: string, label?: string) => {
      await clipboard.copyText(text, label);
    },
    [clipboard]
  );

  // PC keyboard shortcuts (R = Acak Ulang, C = Salin, E = Modal Entropi, Esc = Tutup modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && entropyOpen) {
        setEntropyOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'e') {
        e.preventDefault();
        setEntropyOpen((open) => !open);
      } else if (activeTab === 'generator' && key === 'r') {
        e.preventDefault();
        generator.regenerate();
      } else if (activeTab === 'generator' && key === 'c') {
        e.preventDefault();
        void handleCopyCurrent();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, entropyOpen, generator, handleCopyCurrent]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={history.entries.length}
        userEntropyBits={poolState.estimatedUserBits}
        onOpenEntropy={() => setEntropyOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {activeTab === 'generator' && (
          <GeneratorWorkspace
            config={generator.config}
            result={generator.result}
            analysis={generator.analysis}
            refreshKey={generator.refreshKey}
            copied={clipboard.copied}
            countdown={clipboard.countdown}
            autoClearSeconds={clipboard.autoClearSeconds}
            userEntropyBits={poolState.estimatedUserBits}
            onSetMode={generator.setMode}
            onUpdateRandom={generator.updateRandom}
            onUpdatePassphrase={generator.updatePassphrase}
            onUpdateToken={generator.updateToken}
            onUpdatePin={generator.updatePin}
            onRegenerate={generator.regenerate}
            onCopy={handleCopyCurrent}
            onChangeAutoClear={clipboard.setAutoClearSeconds}
            onOpenEntropy={() => setEntropyOpen(true)}
          />
        )}

        {activeTab === 'batch' && (
          <BatchPanel
            config={generator.config}
            onCopy={handleCopyAny}
            onNotify={notify}
          />
        )}

        {activeTab === 'audit' && <PasswordAuditor />}

        {activeTab === 'history' && (
          <HistoryPanel
            entries={history.entries}
            persistEnabled={history.persistEnabled}
            onTogglePersist={history.setPersistEnabled}
            onCopy={handleCopyAny}
            onRemove={history.removeEntry}
            onClearAll={() => {
              history.clearAll();
              notify('Semua riwayat lokal telah dihapus', 'info');
            }}
          />
        )}
      </main>

      <Footer />

      <EntropyMixerModal
        open={entropyOpen}
        onClose={() => setEntropyOpen(false)}
        onUpdated={setPoolState}
        onApplyAndRegenerate={() => {
          generator.regenerate();
          notify('Entropi SHA-256 dicampur & password diacak ulang', 'success');
        }}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

export default App;
