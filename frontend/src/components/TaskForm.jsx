import { useEffect, useState } from 'react';
import { toDateInputValue } from '../utils/formatDate';
import ErrorMessage from './ErrorMessage';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

export default function TaskForm({
  initialTask = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = null,
}) {
  const isEditMode = Boolean(initialTask?._id);

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [status, setStatus] = useState(initialTask?.status || 'Pending');
  const [priority, setPriority] = useState(initialTask?.priority || 'Medium');
  const [dueDate, setDueDate] = useState(toDateInputValue(initialTask?.dueDate));
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    setStatus(initialTask?.status || 'Pending');
    setPriority(initialTask?.priority || 'Medium');
    setDueDate(toDateInputValue(initialTask?.dueDate));
    setValidationError('');
  }, [initialTask]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onCancel]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 2) {
      setValidationError('Task title must be at least 2 characters long.');
      return;
    }

    if (trimmedTitle.length > 120) {
      setValidationError('Task title cannot exceed 120 characters.');
      return;
    }

    if (description.trim().length > 1000) {
      setValidationError('Description cannot exceed 1000 characters.');
      return;
    }

    setValidationError('');

    await onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate || null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto custom-scrollbar bg-white border border-slate-200 rounded-2xl shadow-2xl animate-modal-in">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <span
              className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${
                isEditMode
                  ? 'bg-amber-100 border border-amber-300 text-amber-900'
                  : 'bg-blue-50 border border-blue-200 text-primary'
              }`}
              aria-hidden="true"
            >
              {isEditMode ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
            </span>
            <div>
              <h2 id="task-form-heading" className="text-base font-bold text-slate-900">
                {isEditMode ? 'Edit Task' : 'Create New Task'}
              </h2>
              <p className="text-xs text-secondary">
                {isEditMode
                  ? 'Update task details, status, or due date.'
                  : 'Fill in the details below to add a task.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="w-8 h-8 rounded-lg text-xl leading-none text-secondary hover:bg-slate-200/70 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer disabled:opacity-50 transition-colors"
            onClick={onCancel}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-6 flex flex-col gap-4">
          {validationError && <ErrorMessage message={validationError} />}
          {serverError && (
            <ErrorMessage message={serverError.message} errors={serverError.errors} />
          )}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="task-title" className="text-sm font-semibold text-slate-900">
                Title <span className="text-danger">*</span>
              </label>
              <span className="text-xs text-secondary">{title.length}/120</span>
            </div>
            <input
              id="task-title"
              type="text"
              className="form-control"
              placeholder="e.g. Finalize API documentation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="task-description" className="text-sm font-semibold text-slate-900">
                Description
              </label>
              <span className="text-xs text-secondary">{description.length}/1000</span>
            </div>
            <textarea
              id="task-description"
              className="form-control resize-y"
              rows={3}
              placeholder="Optional context, acceptance criteria, or notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-status" className="text-sm font-semibold text-slate-900">
                Status
              </label>
              <select
                id="task-status"
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-priority" className="text-sm font-semibold text-slate-900">
                Priority
              </label>
              <select
                id="task-priority"
                className="form-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-due-date" className="text-sm font-semibold text-slate-900">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              className="form-control"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-end gap-2.5">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Adding...'
                : isEditMode
                  ? 'Save changes'
                  : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
