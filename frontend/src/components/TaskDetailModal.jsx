import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, isTaskOverdue } from '../utils/formatDate';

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

export default function TaskDetailModal({ task, onClose, onEdit, onRequestDelete }) {
  useEffect(() => {
    if (!task) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [task, onClose]);

  if (!task) {
    return null;
  }

  const overdue = isTaskOverdue(task.dueDate, task.status);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto custom-scrollbar bg-white border border-slate-200 rounded-2xl shadow-2xl animate-modal-in">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className={`badge ${STATUS_BADGE[task.status] || 'badge-warning'}`}>
                {task.status}
              </span>
              <span className={`badge ${PRIORITY_BADGE[task.priority] || 'badge-primary'}`}>
                {task.priority} Priority
              </span>
            </div>
            <h2 id="task-detail-title" className="text-lg font-bold text-slate-900 break-words">
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            className="w-8 h-8 rounded-lg text-xl leading-none text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
            onClick={onClose}
            aria-label="Close task details"
          >
            ×
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
              Description
            </h3>
            <p className="text-sm text-slate-700 whitespace-pre-line break-words leading-relaxed">
              {task.description ? task.description : 'No description added.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/70">
              <span className="block font-semibold uppercase tracking-wider text-secondary mb-0.5">
                Due Date
              </span>
              <span className={overdue ? 'text-danger font-semibold' : 'text-slate-800 font-medium'}>
                {formatDate(task.dueDate)}
                {overdue ? ' (Overdue)' : ''}
              </span>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/70">
              <span className="block font-semibold uppercase tracking-wider text-secondary mb-0.5">
                Created
              </span>
              <span className="text-slate-800 font-medium">{formatDate(task.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-end gap-2">
          <Link
            to={`/tasks/${task._id}`}
            className="btn btn-secondary btn-sm mr-auto"
            onClick={onClose}
          >
            Open page
          </Link>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-warning btn-sm"
            onClick={() => {
              onClose();
              onEdit(task);
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              onClose();
              onRequestDelete(task);
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
