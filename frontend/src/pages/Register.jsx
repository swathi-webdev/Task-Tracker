import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-heading">
        <div className="auth-header">
          <h1 id="register-heading" className="auth-title">
            Create your account
          </h1>
          <p className="auth-subtitle">Start organizing your tasks with TaskFlow.</p>
        </div>

        <ErrorMessage
          message={errorState.message}
          errors={errorState.errors}
          onDismiss={() => setErrorState({ message: '', errors: [] })}
        />

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="form-field">
            <label htmlFor="register-name" className="form-label">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              className="form-input"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="register-email" className="form-label">
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="register-password" className="form-label">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              className="form-input"
              placeholder="Min. 8 chars (upper, lower, number)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={128}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="register-confirm-password" className="form-label">
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              className="form-input"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              maxLength={128}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="text-link">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
