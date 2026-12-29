import { Link } from 'react-router-dom';
import { formatDate, isTaskDueToday, isTaskOverdue } from '../utils/formatDate';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];

const STATUS_BADGE = {
  Pending: 'badge-warning',
  'In Progress': 'badge-primary',
  Completed: 'badge-success',
};

const PRIORITY_BADGE = {
  Low: 'badge-secondary',
  Medium: 'badge-primary',
  High: 'badge-danger',
};

const PRIORITY_ACCENT = {
  Low: 'border-l-slate-300',
  Medium: 'border-l-primary',
  High: 'border-l-danger',
};

export default function TaskCard({
  task,
  index = 0,
  viewMode = 'grid',
  onView,
  onEdit,
  onRequestDelete,
  onQuickStatusChange,
  isUpdatingStatus = false,
}) {
  const overdue = isTaskOverdue(task.dueDate, task.status);
  const dueToday = isTaskDueToday(task.dueDate, task.status);
  const isCompleted = task.status === 'Completed';
  const isStacked = viewMode === 'grid' || viewMode === 'board';

  const handleToggleComplete = () => {
    const nextStatus = isCompleted ? 'Pending' : 'Completed';
    onQuickStatusChange(task._id, nextStatus);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      className={`bg-white border border-slate-200 border-l-[3px] ${
        PRIORITY_ACCENT[task.priority] || PRIORITY_ACCENT.Medium
      } rounded-xl p-4 sm:p-5 shadow-2xs animate-card-in transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 flex ${
        isStacked
          ? 'flex-col justify-between gap-4 h-full'
          : 'flex-col md:flex-row md:items-center justify-between gap-4'
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleToggleComplete}
              disabled={isUpdatingStatus}
              aria-label={
                isCompleted
                  ? `Mark "${task.title}" as Pending`
                  : `Mark "${task.title}" as Completed`
              }
              aria-pressed={isCompleted}
              className={`mt-0.5 w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 cursor-pointer transition-all disabled:opacity-50 ${
                isCompleted
                  ? 'bg-success border-success text-white'
                  : 'bg-white border-slate-300 text-transparent hover:border-primary'
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => onView(task)}
              className={`text-left text-base font-semibold break-words hover:text-primary transition-colors cursor-pointer ${
                isCompleted ? 'line-through text-secondary' : 'text-slate-900'
              }`}
            >
              {task.title}
            </button>
          </div>

          <span
            className={`badge shrink-0 ${
              PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
            }`}
          >
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="text-sm text-slate-600 whitespace-pre-line break-words line-clamp-3 pl-7">
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-2.5 flex-wrap pt-1 pl-7">
          <label htmlFor={`status-${task._id}`} className="sr-only">
            Change status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            value={task.status}
            disabled={isUpdatingStatus}
            onChange={(e) => onQuickStatusChange(task._id, e.target.value)}
            className={`badge cursor-pointer transition-colors disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              STATUS_BADGE[task.status] || STATUS_BADGE.Pending
            }`}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-white text-slate-900">
                {option}
              </option>
            ))}
          </select>

          <span
            className={`text-xs ${
              overdue
                ? 'text-danger font-semibold'
                : dueToday
                  ? 'text-amber-700 font-semibold'
                  : 'text-secondary'
            }`}
          >
            Due: {formatDate(task.dueDate)}
            {overdue ? ' (Overdue)' : dueToday ? ' (Today)' : ''}
          </span>
        </div>
      </div>

      <div
        className={`grid grid-cols-3 sm:flex items-center sm:justify-end gap-2 shrink-0 ${
          isStacked
            ? 'border-t border-slate-100 pt-3'
            : 'border-t border-slate-100 pt-3 md:border-t-0 md:pt-0'
        }`}
      >
        <Link to={`/tasks/${task._id}`} className="btn btn-secondary btn-sm">
          View
        </Link>
        <button
          type="button"
          className="btn btn-warning btn-sm"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onRequestDelete(task)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
