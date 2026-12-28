import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export default function Login() {
  const { isAuthenticated, login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorState, setErrorState] = useState({ message: '', errors: [] });

  const successBanner = location.state?.successMessage || '';
  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearSessionMessage();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setErrorState({ message: 'Please enter a valid email address.', errors: [] });
      return;
    }

    if (!password) {
      setErrorState({ message: 'Please enter your password.', errors: [] });
      return;
    }

    setIsSubmitting(true);
    setErrorState({ message: '', errors: [] });

    try {
      await login({ email: trimmedEmail, password });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (!error.response) {
        setErrorState({
          message:
            'Unable to connect to the server. Make sure the backend API is running on port 5000.',
          errors: [],
        });
      } else {
        const apiError = error.response.data;
        setErrorState({
          message: apiError?.message || 'Unable to sign in. Please try again.',
          errors: apiError?.errors || [],
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between bg-slate-900 text-slate-100 px-12 py-14">
        <div className="max-w-md space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-blue-300 text-xs font-semibold tracking-wide uppercase">
            TaskFlow Workspace
          </span>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Stay focused on priorities, deadlines, and real progress.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Manage personal tasks with instant search, combined priority and status filters,
            due-date sorting, and live MongoDB summary analytics.
          </p>
        </div>

        <ul className="space-y-3 text-sm text-slate-300 max-w-md">
          <li className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-blue-400" aria-hidden="true" />
            Protected JWT sessions with strict per-user data isolation
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Real-time completion rate and status breakdown
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" aria-hidden="true" />
            Flexible Grid and List views with quick status updates
          </li>
        </ul>
      </aside>

      <div className="flex items-center justify-center px-4 sm:px-8 py-10">
        <section
          className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-4.5"
          aria-labelledby="login-heading"
        >
          <div className="flex flex-col gap-1">
            <h1 id="login-heading" className="text-2xl font-bold text-slate-900">
              Welcome back
            </h1>
            <p className="text-sm text-slate-600">
              Sign in to manage your tasks on TaskFlow.
            </p>
          </div>

          {successBanner && (
            <div
              className="px-3.5 py-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm font-semibold"
              role="status"
            >
              {successBanner}
            </div>
          )}

          {sessionMessage && (
            <ErrorMessage message={sessionMessage} onDismiss={clearSessionMessage} />
          )}
          <ErrorMessage
            message={errorState.message}
            errors={errorState.errors}
            onDismiss={() => setErrorState({ message: '', errors: [] })}
          />

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-sm font-semibold text-slate-900">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className={inputClass}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-sm font-semibold text-slate-900">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`${inputClass} pr-16`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer transition"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
