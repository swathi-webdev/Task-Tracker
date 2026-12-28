import { formatDate, isTaskOverdue } from '../utils/formatDate';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const PRIORITY_BADGE = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-indigo-100 text-indigo-800',
  High: 'bg-rose-100 text-rose-800',
};

export default function TaskCard({
  task,
  viewMode = 'grid',
  onEdit,
  onRequestDelete,
  onQuickStatusChange,
  isUpdatingStatus = false,
}) {
  const overdue = isTaskOverdue(task.dueDate, task.status);
  const isGrid = viewMode === 'grid';

  return (
    <article
      className={`bg-white border border-slate-200 rounded-xl p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 flex ${
        isGrid
          ? 'flex-col justify-between gap-4 h-full'
          : 'flex-col md:flex-row md:items-center justify-between gap-4'
      }`}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h3
            className={`text-base font-semibold break-words ${
              task.status === 'Completed'
                ? 'line-through text-slate-500'
                : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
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
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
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
              overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'
            }`}
          >
            Due: {formatDate(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </span>
        </div>
      </div>

      <div
        className={`flex items-center justify-end gap-2 shrink-0 ${
          isGrid
            ? 'border-t border-slate-100 pt-3'
            : 'border-t border-slate-100 pt-3 md:border-t-0 md:pt-0'
        }`}
      >
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger-soft btn-sm"
          onClick={() => onRequestDelete(task)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
