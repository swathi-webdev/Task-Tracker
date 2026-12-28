import { useEffect, useState } from 'react';
import { toDateInputValue } from '../utils/formatDate';
import ErrorMessage from './ErrorMessage';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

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
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-heading"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="task-form-heading" className="text-lg font-bold text-slate-900">
            {isEditMode ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            className="text-2xl leading-none text-slate-500 hover:text-slate-800 p-1 cursor-pointer disabled:opacity-60"
            onClick={onCancel}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {validationError && <ErrorMessage message={validationError} />}
          {serverError && (
            <ErrorMessage message={serverError.message} errors={serverError.errors} />
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-title" className="text-sm font-semibold text-slate-900">
              Title <span className="text-red-600">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              className={inputClass}
              placeholder="e.g. Finalize API documentation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-description" className="text-sm font-semibold text-slate-900">
              Description
            </label>
            <textarea
              id="task-description"
              className={`${inputClass} resize-y`}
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
                className={inputClass}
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
                className={inputClass}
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
              className={inputClass}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2.5 mt-1">
            <button
              type="button"
              className="px-4 py-2 rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer disabled:opacity-60 transition"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60 transition"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Creating...'
                : isEditMode
                  ? 'Save changes'
                  : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
