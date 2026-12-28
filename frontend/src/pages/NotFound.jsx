import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <section className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xs text-center flex flex-col items-center gap-3">
        <p className="text-4xl font-extrabold text-blue-600">404</p>
        <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
        <p className="text-sm text-slate-600 mb-2">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
        >
          Back to Dashboard
        </Link>
      </section>
    </main>
  );
}
