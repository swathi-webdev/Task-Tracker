export default function EmptyState({
  title = 'No tasks found',
  description = 'Create your first task to start tracking your work.',
  actionLabel,
  actionVariant = 'primary',
  onAction,
}) {
  const isWarningAction = actionVariant === 'warning';

  return (
    <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center flex flex-col items-center gap-2 animate-fade-in">
      <div
        className={`w-11 h-11 rounded-full inline-flex items-center justify-center text-xl font-bold mb-1 ${
          isWarningAction
            ? 'bg-amber-50 text-amber-700 border border-amber-200'
            : 'bg-teal-50 text-primary border border-teal-200'
        }`}
        aria-hidden="true"
      >
        {isWarningAction ? '↺' : '✓'}
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600 mb-3 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          className={`btn ${isWarningAction ? 'btn-warning' : 'btn-primary'}`}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
