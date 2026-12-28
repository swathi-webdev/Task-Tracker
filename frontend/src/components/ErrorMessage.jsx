export default function ErrorMessage({ message, errors = [], onDismiss }) {
  if (!message && (!errors || errors.length === 0)) {
    return null;
  }

  return (
    <div className="alert alert-error" role="alert">
      <div className="alert-body">
        {message && <p className="alert-title">{message}</p>}
        {Array.isArray(errors) && errors.length > 0 && (
          <ul className="alert-list">
            {errors.map((err, index) => (
              <li key={`${err.field || 'error'}-${index}`}>{err.message || String(err)}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          ×
        </button>
      )}
    </div>
  );
}
