import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import { Spinner } from '../../components/Feedback';

/**
 * Confirmation dialog used before destructive actions.
 *
 *   <ConfirmDialog open={...} onClose={...} onConfirm={...} title="Delete project"
 *     message="..." confirmLabel="Delete project" />
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  destructive = true,
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      // The caller shows a toast; keep the dialog open so the action can be retried.
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="btn btn-outline btn-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className={`btn btn-sm ${
              destructive
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-forest text-bone hover:bg-forest-deep'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {busy ? <Spinner size={13} /> : null}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            destructive ? 'bg-red-50 text-red-600' : 'bg-olive/10 text-olive'
          }`}
        >
          <AlertTriangle size={18} />
        </span>
        <p className="text-[13.5px] leading-relaxed text-charcoal/75">{message}</p>
      </div>
    </Modal>
  );
}
