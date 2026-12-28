import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export default function Register() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorState, setErrorState] = useState({ message: '', errors: [] });

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validateForm = () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const clientErrors = [];

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      clientErrors.push({ message: 'Name must be between 2 and 50 characters.' });
    }

    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      clientErrors.push({ message: 'Please enter a valid email address.' });
    }

    if (
      password.length < 8 ||
      password.length > 128 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
    ) {
      clientErrors.push({
        message:
          'Password must be 8–128 characters and include uppercase, lowercase, and a number.',
      });
    }

    if (password !== confirmPassword) {
      clientErrors.push({ message: 'Passwords do not match.' });
    }

    return clientErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateForm();

    if (clientErrors.length > 0) {
      setErrorState({ message: 'Please fix the following errors:', errors: clientErrors });
      return;
    }

    setIsSubmitting(true);
    setErrorState({ message: '', errors: [] });

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      navigate('/login', {
        replace: true,
        state: {
          successMessage: 'Account created successfully! Please sign in.',
        },
      });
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
          message: apiError?.message || 'Registration failed. Please try again.',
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
            Get Started
          </span>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Organize your daily work in minutes.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Create an account to manage tasks with priority badges, due-date tracking,
            server-side pagination, and live status summaries.
          </p>
        </div>

        <p className="text-xs text-slate-400">
          Passwords are hashed securely with bcrypt before storage.
        </p>
      </aside>

      <div className="flex items-center justify-center px-4 sm:px-8 py-10">
        <section
          className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-4.5"
          aria-labelledby="register-heading"
        >
          <div className="flex flex-col gap-1">
            <h1 id="register-heading" className="text-2xl font-bold text-slate-900">
              Create your account
            </h1>
            <p className="text-sm text-slate-600">
              Start organizing your tasks with TaskFlow.
            </p>
          </div>

          <ErrorMessage
            message={errorState.message}
            errors={errorState.errors}
            onDismiss={() => setErrorState({ message: '', errors: [] })}
          />

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="register-name" className="text-sm font-semibold text-slate-900">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                className={inputClass}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={50}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="register-email" className="text-sm font-semibold text-slate-900">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                className={inputClass}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="register-password" className="text-sm font-semibold text-slate-900">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`${inputClass} pr-16`}
                  placeholder="Min. 8 chars (upper, lower, number)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={128}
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

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-confirm-password"
                className="text-sm font-semibold text-slate-900"
              >
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className={inputClass}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                maxLength={128}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer transition"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
