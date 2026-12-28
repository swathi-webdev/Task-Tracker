import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="page-center">
      <section className="not-found-card">
        <p className="not-found-code">404</p>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-text">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </section>
    </main>
  );
}
