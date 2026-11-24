import { useEffect, useRef } from 'react';

// --- Accessible confirm dialog (replaces window.confirm) ---
// Props:
//   open      - boolean; renders the modal when true
//   title     - heading
//   message   - body text
//   confirmLabel / cancelLabel - button text
//   danger    - style the confirm button red (destructive actions)
//   onConfirm - called on confirm
//   onCancel  - called on cancel / Esc / backdrop click
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
      // Enter confirms unless a button already has focus (its native click handles it)
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) onConfirm?.();
    };
    document.addEventListener('keydown', onKey);
    confirmRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
      >
        <h2 id="confirm-title" className="text-lg font-semibold text-dark">
          {title}
        </h2>
        {message && <p className="text-gray-600 mt-2 text-sm">{message}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-white font-medium rounded-lg transition-colors ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-accent text-black hover:bg-accent-dark'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}