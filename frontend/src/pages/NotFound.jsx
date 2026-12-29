import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <section className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center flex flex-col items-center gap-3 animate-modal-in">
        <p className="text-4xl font-extrabold text-primary">404</p>
        <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
        <p className="text-sm text-slate-600 mb-2">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </section>
    </main>
  );
}
