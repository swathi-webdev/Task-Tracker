import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { getCurrentUser } from '../services/authService';
import { getTaskSummary } from '../services/taskService';
import { formatDate } from '../utils/formatDate';

export default function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(user);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    pendingCount: 0,
    inProgressCount: 0,
    completedCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProfileData = async () => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const [meRes, summaryRes] = await Promise.all([
          getCurrentUser(),
          getTaskSummary(),
        ]);

        if (isMounted) {
          setProfile(meRes.data.user);
          setSummary(summaryRes.data);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || 'Unable to load profile details.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfileData();
    return () => {
      isMounted = false;
    };
  }, []);

  const completionPercent =
    summary.totalTasks > 0
      ? Math.round((summary.completedCount / summary.totalTasks) * 100)
      : 0;

  const displayName = profile?.name || user?.name || 'User';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <main className="w-full max-w-5xl mx-auto px-3.5 sm:px-5 py-6 sm:py-8 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          ← Back to Dashboard
        </Link>
      </div>

      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-14 text-center">
          <LoadingSpinner label="Loading your profile..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-fade-in">
          <section className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-14 h-14 rounded-2xl bg-primary text-white text-xl font-bold inline-flex items-center justify-center shrink-0 shadow-xs"
                aria-hidden="true"
              >
                {initial}
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-slate-900 break-words">
                  {displayName}
                </h1>
                <p className="text-xs text-secondary break-all">
                  {profile?.email || user?.email}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3 text-sm">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-secondary">
                  Member Since
                </span>
                <span className="text-slate-900 font-medium">
                  {profile?.createdAt ? formatDate(profile.createdAt) : 'Active account'}
                </span>
              </div>
            </div>
          </section>

          <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Task Activity Overview</h2>
                <p className="text-xs text-secondary">
                  Live summary aggregated from your personal task collection.
                </p>
              </div>
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Open Workspace
              </Link>
            </div>

            {errorMessage && (
              <ErrorMessage message={errorMessage} onDismiss={() => setErrorMessage('')} />
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 border-t-[3px] border-t-secondary p-3.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                  Total
                </span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">
                  {summary.totalTasks}
                </strong>
              </div>
              <div className="rounded-xl border border-slate-200 border-t-[3px] border-t-warning p-3.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                  Pending
                </span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">
                  {summary.pendingCount}
                </strong>
              </div>
              <div className="rounded-xl border border-slate-200 border-t-[3px] border-t-primary p-3.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  In Progress
                </span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">
                  {summary.inProgressCount}
                </strong>
              </div>
              <div className="rounded-xl border border-slate-200 border-t-[3px] border-t-success p-3.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-success">
                  Completed
                </span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">
                  {summary.completedCount}
                </strong>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-secondary uppercase tracking-wider">
                  Completion Rate
                </span>
                <span className="text-slate-900">{completionPercent}%</span>
              </div>
              <div
                className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex"
                role="progressbar"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                {summary.totalTasks > 0 ? (
                  <>
                    <div
                      className="h-full bg-success transition-all duration-300"
                      style={{
                        width: `${(summary.completedCount / summary.totalTasks) * 100}%`,
                      }}
                      title={`Completed: ${summary.completedCount}`}
                    />
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{
                        width: `${(summary.inProgressCount / summary.totalTasks) * 100}%`,
                      }}
                      title={`In Progress: ${summary.inProgressCount}`}
                    />
                    <div
                      className="h-full bg-warning transition-all duration-300"
                      style={{
                        width: `${(summary.pendingCount / summary.totalTasks) * 100}%`,
                      }}
                      title={`Pending: ${summary.pendingCount}`}
                    />
                  </>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                  Completed ({summary.completedCount})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                  In Progress ({summary.inProgressCount})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-warning" aria-hidden="true" />
                  Pending ({summary.pendingCount})
                </span>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
