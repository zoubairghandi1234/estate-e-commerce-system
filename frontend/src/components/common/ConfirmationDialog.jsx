import Modal from './Modal';

export default function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirmer l’action',
  description,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'primary',
  loading = false,
  children,
}) {
  const confirmClass =
    tone === 'danger'
      ? 'bg-error-container text-on-error-container hover:opacity-90'
      : tone === 'success'
        ? 'bg-success text-on-success hover:opacity-95'
        : tone === 'warning'
          ? 'bg-warning-container text-on-warning-container hover:opacity-90'
          : 'bg-primary text-on-primary hover:opacity-95';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-outline bg-surface px-4 py-2 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-low"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded px-4 py-2 font-label text-label-lg transition-opacity disabled:opacity-60 ${confirmClass}`}
          >
            {loading ? 'Traitement…' : confirmLabel}
          </button>
        </>
      }
    >
      {children || <p className="font-body text-body-md text-on-surface-variant">Cette action est irréversible.</p>}
    </Modal>
  );
}
