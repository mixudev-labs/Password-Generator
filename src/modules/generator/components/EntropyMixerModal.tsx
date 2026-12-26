import { Fingerprint, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { entropyPool, type EntropyPoolState } from '@/modules/crypto';

interface EntropyMixerModalProps {
  open: boolean;
  onClose: () => void;
  onUpdated: (state: EntropyPoolState) => void;
  onApplyAndRegenerate: () => void;
}

export function EntropyMixerModal({
  open,
  onClose,
  onUpdated,
  onApplyAndRegenerate,
}: EntropyMixerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [poolState, setPoolState] = useState<EntropyPoolState>(() => entropyPool.getState());
  const [textSeed, setTextSeed] = useState('');
  const [stirring, setStirring] = useState(false);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [open]);

  if (!open) return null;

  const displayedPool = poolState.sampleCount === 0 ? entropyPool.getState() : poolState;

  const drawDot = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createRadialGradient(x, y, 0, x, y, 14);
    grad.addColorStop(0, 'rgba(100, 184, 155, 0.55)');
    grad.addColorStop(1, 'rgba(100, 184, 155, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.buttons === 0 && e.movementX === 0 && e.movementY === 0) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scaleX = e.currentTarget.width / Math.max(1, rect.width);
    const scaleY = e.currentTarget.height / Math.max(1, rect.height);
    drawDot(x * scaleX, y * scaleY);
    const next = entropyPool.feedPointerSample(Math.round(x), Math.round(y));
    setPoolState(next);
    onUpdated(next);
  };

  const handleTextChange = (val: string) => {
    const added = val.length > textSeed.length ? val.slice(textSeed.length) : val;
    setTextSeed(val);
    if (added) {
      const next = entropyPool.feedTextEntropy(added);
      setPoolState(next);
      onUpdated(next);
    }
  };

  const handleStirAndApply = async () => {
    setStirring(true);
    const next = await entropyPool.stirWithSha256();
    setPoolState(next);
    onUpdated(next);
    setStirring(false);
    onApplyAndRegenerate();
    onClose();
  };

  const handleReset = () => {
    const next = entropyPool.reset();
    setPoolState(next);
    setTextSeed('');
    onUpdated(next);
    canvasRef.current?.getContext('2d')?.clearRect(0, 0, 480, 160);
  };

  const pct = Math.min(100, Math.round((displayedPool.estimatedUserBits / 256) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Aduk Entropi"
        className="vault-card w-full max-w-md rounded-2xl p-5 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            Entropi Tambahan (SHA-256)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1 opacity-70 hover:opacity-100"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="relative mt-4 overflow-hidden rounded-xl border"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-inset)' }}
        >
          <canvas
            ref={canvasRef}
            width={480}
            height={160}
            onPointerMove={handlePointerMove}
            className="block h-40 w-full touch-none cursor-crosshair"
          />
          {displayedPool.sampleCount === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Gerakkan kursor atau usap jari di sini
              </p>
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-mono-code tabular-nums" style={{ color: 'var(--accent-bright)' }}>
              +{displayedPool.estimatedUserBits} bit
            </span>
            <span className="font-mono-code inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Fingerprint className="h-3 w-3" />
              {displayedPool.fingerprint}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-chip)' }}>
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>

        <input
          type="text"
          value={textSeed}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Atau ketik teks acak (opsional)..."
          className="font-mono-code mt-3 w-full rounded-lg border px-3 py-2 text-xs outline-none"
          style={{
            backgroundColor: 'var(--bg-surface-inset)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
            style={{
              backgroundColor: 'transparent',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            disabled={stirring}
            onClick={handleStirAndApply}
            className="inline-flex h-9 items-center rounded-lg px-4 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-on)',
            }}
          >
            {stirring ? 'Memproses...' : 'Terapkan'}
          </button>
        </div>
      </div>
    </div>
  );
}
