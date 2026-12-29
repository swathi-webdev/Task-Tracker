import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskForm from '../components/TaskForm';
import { deleteTask, getTaskById, updateTask } from '../services/taskService';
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

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTask = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await getTaskById(id);
      setTask(response.data.task);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Unable to load task details.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleStatusChange = async (nextStatus) => {
    if (!task?._id) {
      return;
    }

    setIsUpdatingStatus(true);
    setErrorMessage('');

    try {
      const response = await updateTask(task._id, { status: nextStatus });
      setTask(response.data.task);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Failed to update task status.'
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    if (!task?._id) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const response = await updateTask(task._id, payload);
      setTask(response.data.task);
      setIsEditOpen(false);
    } catch (error) {
      const apiError = error.response?.data;
      setFormError({
        message: apiError?.message || 'Failed to save changes.',
        errors: apiError?.errors || [],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!task?._id) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteTask(task._id);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Failed to delete task.'
      );
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const overdue = task ? isTaskOverdue(task.dueDate, task.status) : false;

  return (
    <main className="w-full max-w-5xl mx-auto px-3.5 sm:px-5 py-6 sm:py-8 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          ← Back to Dashboard
        </Link>
      </div>

      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-14 text-center">
          <LoadingSpinner label="Loading task details..." />
        </div>
      ) : errorMessage && !task ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 animate-fade-in">
          <ErrorMessage message={errorMessage} />
          <Link to="/dashboard" className="btn btn-primary">
            Return to Dashboard
          </Link>
        </div>
      ) : task ? (
        <section className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden animate-modal-in">
          <div className="px-5 sm:px-7 py-5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <label htmlFor="detail-page-status" className="sr-only">
                  Task status
                </label>
                <select
                  id="detail-page-status"
                  value={task.status}
                  disabled={isUpdatingStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className={`badge cursor-pointer ${
                    STATUS_BADGE[task.status] || 'badge-warning'
                  }`}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-white text-slate-900">
                      {option}
                    </option>
                  ))}
                </select>
                <span
                  className={`badge ${
                    PRIORITY_BADGE[task.priority] || 'badge-primary'
                  }`}
                >
                  {task.priority} Priority
                </span>
              </div>

              <h1
                className={`text-xl sm:text-2xl font-bold break-words ${
                  task.status === 'Completed'
                    ? 'line-through text-secondary'
                    : 'text-slate-900'
                }`}
              >
                {task.title}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                className="btn btn-warning btn-sm"
                onClick={() => {
                  setFormError(null);
                  setIsEditOpen(true);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setIsDeleteOpen(true)}
              >
                Delete
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            {errorMessage && (
              <ErrorMessage message={errorMessage} onDismiss={() => setErrorMessage('')} />
            )}

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1.5">
                Description
              </h2>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line break-words leading-relaxed">
                {task.description ? task.description : 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-slate-100 text-sm">
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70">
                <span className="block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                  Due Date
                </span>
                <span className={overdue ? 'text-danger font-semibold' : 'text-slate-900 font-medium'}>
                  {formatDate(task.dueDate)}
                  {overdue ? ' (Overdue)' : ''}
                </span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70">
                <span className="block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                  Created
                </span>
                <span className="text-slate-900 font-medium">{formatDate(task.createdAt)}</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70">
                <span className="block text-xs font-semibold uppercase tracking-wider text-secondary mb-1">
                  Last Updated
                </span>
                <span className="text-slate-900 font-medium">{formatDate(task.updatedAt)}</span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {isEditOpen && task && (
        <TaskForm
          initialTask={task}
          onSubmit={handleEditSubmit}
          onCancel={() => {
            if (!isSubmitting) {
              setIsEditOpen(false);
            }
          }}
          isSubmitting={isSubmitting}
          serverError={formError}
        />
      )}

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete task"
        message={
          task
            ? `Are you sure you want to delete "${task.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setIsDeleteOpen(false);
          }
        }}
      />
    </main>
  );
}
