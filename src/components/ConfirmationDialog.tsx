import {useEffect} from 'react';
import {AlertCircle, X} from 'lucide-react';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="glass-panel relative w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-md p-1.5 text-regolith/60 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
        <div className="flex items-start gap-3">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
              destructive ? 'bg-rose-500/15 text-rose-400' : 'bg-cyan-glow/15 text-cyan-glow'
            }`}
          >
            <AlertCircle className="size-5" />
          </div>
          <div>
            <h3 id="confirm-dialog-title" className="font-display text-base tracking-wider text-white uppercase">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-regolith/75">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg px-4 py-2 font-mono text-label uppercase text-regolith/80 ring-1 ring-white/15 transition hover:bg-white/5 hover:text-white"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2 font-mono text-label uppercase transition ${
              destructive
                ? 'bg-rose-500 text-white hover:bg-rose-400 disabled:opacity-50'
                : 'bg-cyan-glow text-void hover:bg-white disabled:opacity-50'
            }`}
          >
            {loading ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
