export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div
      className="inline-flex items-center gap-2.5 text-slate-600 text-sm"
      role="status"
      aria-live="polite"
    >
      <span
        className="w-5 h-5 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin"
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </div>
  );
}
