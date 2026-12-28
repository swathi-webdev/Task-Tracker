export default function EmptyState({
  title = 'No tasks found',
  description = 'Create your first task to start tracking your work.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center flex flex-col items-center gap-2">
      <div
        className="w-11 h-11 rounded-full bg-slate-100 text-blue-600 inline-flex items-center justify-center text-xl font-bold mb-1"
        aria-hidden="true"
      >
        ✓
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600 mb-3">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer transition"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
