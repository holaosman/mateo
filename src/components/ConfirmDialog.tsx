import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="story-card rounded-2xl max-w-md w-full p-6 animate-pop-in">
        <h3 id="confirm-title" className="text-xl font-bold text-ink">
          {title}
        </h3>
        <p className="mt-2 text-sm text-ink-muted leading-relaxed">
          {description}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="story-btn px-4 py-2.5 rounded-xl text-sm font-semibold text-ink bg-parchment-deep hover:bg-[#e8dec8] cursor-pointer whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`story-btn px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer whitespace-nowrap ${
              danger
                ? 'bg-terracotta hover:bg-[#b03e27] shadow-[0_3px_0_#91301c]'
                : 'bg-emerald-andes hover:bg-[#0a6347] shadow-[0_3px_0_#074c37]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
