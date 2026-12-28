import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { isAuthenticated, login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-heading">
        <div className="auth-header">
          <h1 id="login-heading" className="auth-title">
            Welcome back
          </h1>
          <p className="auth-subtitle">Sign in to manage your tasks on TaskFlow.</p>
        </div>

        {successBanner && (
          <div className="alert alert-success" role="status">
            <p className="alert-title">{successBanner}</p>
          </div>
        )}

        {sessionMessage && <ErrorMessage message={sessionMessage} onDismiss={clearSessionMessage} />}
        <ErrorMessage
          message={errorState.message}
          errors={errorState.errors}
          onDismiss={() => setErrorState({ message: '', errors: [] })}
        />

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="form-field">
            <label htmlFor="login-email" className="form-label">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-link">
            Create one
          </Link>
        </p>
      </section>
    </main>
  );
}
