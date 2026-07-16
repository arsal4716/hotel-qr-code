import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Delete",
  danger = true,
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-white/70 text-sm">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="luxe-btn-ghost" onClick={onClose} type="button">
          Cancel
        </button>
        <button
          className={danger ? "luxe-btn-danger" : "luxe-btn-gold"}
          onClick={onConfirm}
          disabled={loading}
          type="button"
        >
          {loading ? "Working..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
