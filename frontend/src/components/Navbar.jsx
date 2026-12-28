import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-mark" aria-hidden="true">
            TF
          </span>
          <span>TaskFlow</span>
        </Link>

        <nav className="navbar-actions" aria-label="Primary navigation">
          {isAuthenticated ? (
            <>
              <span className="navbar-user" title={user?.email}>
                {user?.name}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <div className="navbar-auth-links">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
