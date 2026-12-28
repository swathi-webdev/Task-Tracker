import { useState } from 'react';
import { formatDate, isTaskOverdue } from '../utils/formatDate';

const STATUS_CLASS = {
  Pending: 'badge-status-pending',
  'In Progress': 'badge-status-progress',
  Completed: 'badge-status-completed',
};

const PRIORITY_CLASS = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
};

export default function TaskCard({ task, onEdit, onDelete, isDeleting = false }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const overdue = isTaskOverdue(task.dueDate, task.status);

  const handleConfirmDelete = async () => {
    await onDelete(task._id);
    setConfirmingDelete(false);
  };

  return (
    <article className="task-card">
      <div className="task-card-main">
        <div className="task-card-header">
          <h3 className="task-card-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge ${STATUS_CLASS[task.status] || 'badge-status-pending'}`}>
              {task.status}
            </span>
            <span className={`badge ${PRIORITY_CLASS[task.priority] || 'badge-priority-medium'}`}>
              {task.priority}
            </span>
          </div>
        </div>

        {task.description && <p className="task-card-description">{task.description}</p>}

        <div className="task-card-meta">
          <span className={overdue ? 'meta-due meta-overdue' : 'meta-due'}>
            Due: {formatDate(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </span>
        </div>
      </div>

      <div className="task-card-actions">
        {confirmingDelete ? (
          <div className="delete-confirm" role="group" aria-label="Confirm delete task">
            <span className="delete-confirm-text">Delete?</span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Confirm'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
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
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(task)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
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
