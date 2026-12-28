export default function ErrorMessage({ message, errors = [], onDismiss }) {
  if (!message && (!errors || errors.length === 0)) {
    return null;
  }

  return (
    <div
      className="flex items-start justify-between gap-3 px-3.5 py-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm"
      role="alert"
    >
      <div>
        {message && <p className="font-semibold m-0">{message}</p>}
        {Array.isArray(errors) && errors.length > 0 && (
          <ul className="mt-1.5 pl-4 list-disc space-y-0.5">
            {errors.map((err, index) => (
              <li key={`${err.field || 'error'}-${index}`}>{err.message || String(err)}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="text-lg leading-none text-red-700 hover:text-red-900 cursor-pointer"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          ×
        </button>
      )}
    </div>
  );
}
