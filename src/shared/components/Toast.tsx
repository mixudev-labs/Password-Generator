import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warn';
}

interface ToastProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const icon =
    toast.tone === 'warn' ? (
      <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: 'var(--amber)' }} />
    ) : toast.tone === 'info' ? (
      <Info className="h-4 w-4 shrink-0" style={{ color: 'var(--cyan)' }} />
    ) : (
      <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-bright)' }} />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full border px-4 py-2.5 shadow-2xl backdrop-blur-md animate-fade-up lg:bottom-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
        color: 'var(--text-primary)',
      }}
    >
      {icon}
      <span className="truncate text-xs font-medium sm:text-sm">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="ml-1 rounded-full p-0.5 transition-opacity hover:opacity-100 opacity-60"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
