import { useState } from 'react';
import { formatDate, isTaskOverdue } from '../utils/formatDate';

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  Completed: 'bg-emerald-100 text-emerald-800',
};

const PRIORITY_BADGE = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-indigo-100 text-indigo-800',
  High: 'bg-red-100 text-red-800',
};

export default function TaskCard({ task, onEdit, onDelete, isDeleting = false }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const overdue = isTaskOverdue(task.dueDate, task.status);

  const handleConfirmDelete = async () => {
    await onDelete(task._id);
    setConfirmingDelete(false);
  };

  return (
    <article className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-xs flex flex-col md:flex-row md:items-start justify-between gap-4">
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="text-base font-semibold text-slate-900 break-words">
            {task.title}
          </h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                STATUS_BADGE[task.status] || STATUS_BADGE.Pending
              }`}
            >
              {task.status}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
              }`}
            >
              {task.priority}
            </span>
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-slate-600 whitespace-pre-line break-words">
            {task.description}
          </p>
        )}

        <div className="text-xs text-slate-500">
          <span className={overdue ? 'text-red-600 font-semibold' : ''}>
            Due: {formatDate(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 shrink-0 border-t border-slate-200 pt-3 md:border-t-0 md:pt-0">
        {confirmingDelete ? (
          <div className="flex items-center gap-1.5" role="group" aria-label="Confirm delete task">
            <span className="text-xs font-semibold text-red-600 mr-1">Delete?</span>
            <button
              type="button"
              className="px-3 py-1.5 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer disabled:opacity-60 transition"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Confirm'}
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-60 transition"
              onClick={() => setConfirmingDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer transition"
              onClick={() => onEdit(task)}
            >
              Edit
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-md text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer transition"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
