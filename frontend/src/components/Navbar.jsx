import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2.5 font-bold text-lg tracking-tight text-slate-900 shrink-0"
        >
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-white text-sm font-bold shadow-xs transition-transform duration-150 hover:scale-105"
            aria-hidden="true"
          >
            TF
          </span>
          <span>TaskFlow</span>
        </Link>

        {isAuthenticated && (
          <nav className="flex items-center gap-3" aria-label="User navigation">
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                className="w-9 h-9 rounded-full border border-teal-200 bg-teal-50 text-primary inline-flex items-center justify-center cursor-pointer transition-all duration-150 hover:bg-teal-100 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+0.5rem)] min-w-52 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-30 animate-pop-in"
                  role="menu"
                >
                  <div className="px-3 py-2 flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-slate-900 break-words">
                      {user?.name}
                    </span>
                    {user?.email && (
                      <span className="text-xs text-secondary break-all">
                        {user.email}
                      </span>
                    )}
                  </div>
                  <div className="h-px bg-slate-200 my-1" />
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    className="block w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    role="menuitem"
                    className="block w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <div className="h-px bg-slate-200 my-1" />
                  <button
                    type="button"
                    role="menuitem"
                    className="w-full text-left rounded-lg px-3 py-2 text-sm font-semibold text-danger hover:bg-rose-50 cursor-pointer transition-colors"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
