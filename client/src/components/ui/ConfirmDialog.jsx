export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'default',
  requireText,
  confirmInputValue,
  onConfirmInputChange,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const confirmCls =
    confirmVariant === 'danger'
      ? 'bg-error text-white hover:opacity-90'
      : confirmVariant === 'warning'
        ? 'bg-amber-500 text-white hover:opacity-90'
        : 'bg-gradient-to-br from-primary to-primary_container text-white hover:opacity-95';

  const blocked = requireText && confirmInputValue !== requireText;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#022448]/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl max-w-md w-full p-8 shadow-ambient animate-in fade-in zoom-in duration-150">
        <h2 className="text-xl font-bold text-primary mb-2">{title}</h2>
        <p className="text-on_surface_variant text-sm font-medium leading-relaxed mb-6">{message}</p>
        {requireText && (
          <div className="mb-6">
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-2">
              Type <span className="font-mono">{requireText}</span> to confirm
            </label>
            <input
              value={confirmInputValue || ''}
              onChange={(e) => onConfirmInputChange?.(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-mono"
              autoComplete="off"
            />
          </div>
        )}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg font-bold text-sm text-primary_fixed_variant hover:bg-surface_container_low"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={blocked}
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-lg font-bold text-sm disabled:opacity-40 ${confirmCls}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
