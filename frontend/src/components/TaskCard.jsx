import { formatDate, isTaskOverdue } from '../utils/formatDate';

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
  const isGrid = viewMode === 'grid';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      className={`bg-white border border-slate-200 border-l-[3px] ${
        PRIORITY_ACCENT[task.priority] || PRIORITY_ACCENT.Medium
      } rounded-xl p-4 sm:p-5 shadow-2xs animate-card-in transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 flex ${
        isGrid
          ? 'flex-col justify-between gap-4 h-full'
          : 'flex-col md:flex-row md:items-center justify-between gap-4'
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onView(task)}
            className={`text-left text-base font-semibold break-words hover:text-primary transition-colors cursor-pointer ${
              task.status === 'Completed'
                ? 'line-through text-secondary'
                : 'text-slate-900'
            }`}
          >
            {task.title}
          </button>
          <span
            className={`badge shrink-0 ${
              PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
            }`}
          >
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="text-sm text-slate-600 whitespace-pre-line break-words line-clamp-3">
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-2.5 flex-wrap pt-1">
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
              overdue ? 'text-danger font-semibold' : 'text-secondary'
            }`}
          >
            Due: {formatDate(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </span>
        </div>
      </div>

      <div
        className={`flex items-center justify-end gap-2 flex-wrap shrink-0 ${
          isGrid
            ? 'border-t border-slate-100 pt-3'
            : 'border-t border-slate-100 pt-3 md:border-t-0 md:pt-0'
        }`}
      >
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onView(task)}
        >
          View
        </button>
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
