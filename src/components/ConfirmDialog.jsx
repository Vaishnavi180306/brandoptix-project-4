import { useEffect, useRef } from "react";

export default function ConfirmDialog({ title, message, confirmLabel, busy, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    const previouslyFocused = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => previouslyFocused?.focus?.();
  }, []);

  return (
    <dialog ref={ref} className="confirm" aria-labelledby="confirm-title" onClose={() => !busy && onCancel()}>
      <h2 id="confirm-title">{title}</h2>
      <p>{message}</p>
      <div className="confirm-actions">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Deleting…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
