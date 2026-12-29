import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import TaskCard from '../components/TaskCard';
import TaskDetailModal from '../components/TaskDetailModal';
import TaskFilters from '../components/TaskFilters';
import TaskForm from '../components/TaskForm';
import { useAuth } from '../hooks/useAuth';
import {
  deleteTask,
  getTasks,
  getTaskSummary,
  updateTask,
} from '../services/taskService';

const PAGE_LIMIT = 9;

const STATUS_ROUTE_MAP = {
  '': '/dashboard',
  Pending: '/pending',
  'In Progress': '/progress',
  Completed: '/completed',
};

const formatWorkspaceOwner = (fullName) => {
  const firstWord = fullName?.trim().split(/\s+/)[0] || '';
  if (!firstWord) {
    return '';
  }
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
};

export default function Dashboard({ fixedStatus = '' }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ownerName = formatWorkspaceOwner(user?.name);

  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    pendingCount: 0,
    inProgressCount: 0,
    completedCount: 0,
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalTasks: 0,
    limit: PAGE_LIMIT,
  });

  // Query & view state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortValue, setSortValue] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Reset pagination when route status changes (/dashboard, /pending, /progress, /completed)
  useEffect(() => {
    setPage(1);
  }, [fixedStatus]);

  // Display feedback forwarded from routes like /tasks/create
  useEffect(() => {
    if (location.state?.feedbackMessage) {
      setFeedbackMessage(location.state.feedbackMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Debounce search input to reduce unnecessary API requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Auto-dismiss transient success feedback
  useEffect(() => {
    if (!feedbackMessage) {
      return undefined;
    }

    const timer = setTimeout(() => setFeedbackMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [feedbackMessage]);

  // Keyboard shortcuts: '/' focuses search, 'n' navigates to /tasks/create
  useEffect(() => {
    const handleShortcut = (event) => {
      if (isFormOpen || viewingTask || taskToDelete) {
        return;
      }

      const tagName = event.target?.tagName;
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
        return;
      }

      if (event.key === '/') {
        event.preventDefault();
        document.getElementById('task-search')?.focus();
      } else if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        navigate('/tasks/create');
      }
    };

    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [isFormOpen, viewingTask, taskToDelete, navigate]);

  const fetchSummary = useCallback(async () => {
    const response = await getTaskSummary();
    setSummary(response.data);
  }, []);

  const fetchTasks = useCallback(async () => {
    const [sortBy, order] = sortValue.split(':');
    const response = await getTasks({
      search: debouncedSearch,
      status: fixedStatus,
      priority: priorityFilter,
      sortBy,
      order,
      page,
      limit: PAGE_LIMIT,
    });

    setTasks(response.data.tasks);
    setPagination(response.data.pagination);
  }, [debouncedSearch, fixedStatus, priorityFilter, sortValue, page]);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setPageError('');

    try {
      await Promise.all([fetchTasks(), fetchSummary()]);
    } catch (error) {
      setPageError(
        error.response?.data?.message || 'Unable to load your tasks. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchTasks, fetchSummary]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || fixedStatus || priorityFilter || sortValue !== 'createdAt:desc'
  );

  const completionPercent =
    summary.totalTasks > 0
      ? Math.round((summary.completedCount / summary.totalTasks) * 100)
      : 0;

  const statusTabs = [
    { label: 'All', value: '', to: '/dashboard', count: summary.totalTasks },
    { label: 'Pending', value: 'Pending', to: '/pending', count: summary.pendingCount },
    {
      label: 'In Progress',
      value: 'In Progress',
      to: '/progress',
      count: summary.inProgressCount,
    },
    { label: 'Completed', value: 'Completed', to: '/completed', count: summary.completedCount },
  ];

  const handleStatusChange = (value) => {
    const targetRoute = STATUS_ROUTE_MAP[value] || '/dashboard';
    navigate(targetRoute);
  };

  const handlePriorityChange = (value) => {
    setPriorityFilter(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSortValue(value);
    setPage(1);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormError(null);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) {
      return;
    }
    setIsFormOpen(false);
    setEditingTask(null);
    setFormError(null);
  };

  const handleFormSubmit = async (payload) => {
    if (!editingTask?._id) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await updateTask(editingTask._id, payload);
      setFeedbackMessage('Task updated successfully.');
      setIsFormOpen(false);
      setEditingTask(null);
      await loadDashboardData();
    } catch (error) {
      const apiError = error.response?.data;
      setFormError({
        message: apiError?.message || 'Failed to save task.',
        errors: apiError?.errors || [],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (taskId, nextStatus) => {
    setUpdatingTaskId(taskId);
    setPageError('');

    try {
      await updateTask(taskId, { status: nextStatus });
      setFeedbackMessage(`Task marked as ${nextStatus}.`);
      await loadDashboardData();
    } catch (error) {
      setPageError(error.response?.data?.message || 'Failed to update task status.');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete?._id) {
      return;
    }

    setIsDeleting(true);
    setPageError('');

    try {
      await deleteTask(taskToDelete._id);
      setTaskToDelete(null);
      setFeedbackMessage('Task deleted.');

      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadDashboardData();
      }
    } catch (error) {
      setPageError(error.response?.data?.message || 'Failed to delete task.');
      setTaskToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="w-full max-w-5xl mx-auto px-3.5 sm:px-5 py-5 sm:py-7 flex flex-col gap-4 sm:gap-5 desktop-fixed-shell">
      {/* Fixed top workspace controls on tall desktop viewports */}
      <div className="shrink-0 flex flex-col gap-3.5 sm:gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 break-words">
              {ownerName ? `${ownerName}'s Workspace` : 'Task Workspace'}
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-secondary">
              {summary.totalTasks > 0
                ? `${summary.pendingCount} pending · ${summary.inProgressCount} in progress · ${summary.completedCount} completed`
                : 'Plan, prioritize, and track your tasks in one focused workspace.'}
            </p>
          </div>

          <Link to="/tasks/create" className="btn btn-primary w-full sm:w-auto">
            + New Task
          </Link>
        </div>

        {/* Summary metrics + live completion progress from GET /api/tasks/summary */}
        <section
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3"
          aria-label="Task summary"
        >
          <Link
            to="/dashboard"
            className="bg-white border border-slate-200 border-t-[3px] border-t-secondary rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xs flex flex-col gap-1 animate-rise-in transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-secondary">
              Total Tasks
            </span>
            <strong className="text-xl sm:text-2xl font-bold leading-none text-slate-900">
              {summary.totalTasks}
            </strong>
          </Link>

          <Link
            to="/pending"
            style={{ animationDelay: '40ms' }}
            className="bg-white border border-slate-200 border-t-[3px] border-t-warning rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xs flex flex-col gap-1 animate-rise-in transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-700">
              Pending
            </span>
            <strong className="text-xl sm:text-2xl font-bold leading-none text-slate-900">
              {summary.pendingCount}
            </strong>
          </Link>

          <Link
            to="/progress"
            style={{ animationDelay: '80ms' }}
            className="bg-white border border-slate-200 border-t-[3px] border-t-primary rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xs flex flex-col gap-1 animate-rise-in transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-primary">
              In Progress
            </span>
            <strong className="text-xl sm:text-2xl font-bold leading-none text-slate-900">
              {summary.inProgressCount}
            </strong>
          </Link>

          <Link
            to="/completed"
            style={{ animationDelay: '120ms' }}
            className="bg-white border border-slate-200 border-t-[3px] border-t-success rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xs flex flex-col gap-1 animate-rise-in transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-success">
              Completed
            </span>
            <strong className="text-xl sm:text-2xl font-bold leading-none text-slate-900">
              {summary.completedCount}
            </strong>
          </Link>

          <div
            style={{ animationDelay: '160ms' }}
            className="col-span-2 sm:col-span-2 lg:col-span-1 bg-white border border-slate-200 border-t-[3px] border-t-slate-800 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xs flex flex-col justify-between gap-2 animate-rise-in transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Completion
              </span>
              <strong className="text-sm font-bold text-slate-900">
                {completionPercent}%
              </strong>
            </div>
            <div
              className="w-full h-2 rounded-full bg-slate-100 overflow-hidden"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall task completion percentage"
            >
              <div
                className="h-full bg-success rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* Status tabs linked directly to routes (/dashboard, /pending, /progress, /completed) */}
        <nav
          className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2"
          aria-label="Quick status filter"
        >
          {statusTabs.map((tab) => {
            const isActive = fixedStatus === tab.value;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center justify-between sm:justify-start gap-2 px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-secondary hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-xs ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-secondary'
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </nav>

        <TaskFilters
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          status={fixedStatus}
          onStatusChange={handleStatusChange}
          priority={priorityFilter}
          onPriorityChange={handlePriorityChange}
          sortValue={sortValue}
          onSortChange={handleSortChange}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {pageError && (
          <ErrorMessage message={pageError} onDismiss={() => setPageError('')} />
        )}
      </div>

      {/* Scrollable task content region */}
      <div className="desktop-scroll-region custom-scrollbar">
        {isLoading ? (
          <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
            <LoadingSpinner label="Loading tasks..." />
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            title={
              hasActiveFilters
                ? 'No matching tasks'
                : 'No tasks yet'
            }
            description={
              hasActiveFilters
                ? 'Try clearing or adjusting your search and filter criteria.'
                : 'Create your first task to organize your upcoming work.'
            }
            actionLabel={hasActiveFilters ? undefined : 'Create your first task'}
            onAction={hasActiveFilters ? undefined : () => navigate('/tasks/create')}
          />
        ) : viewMode === 'board' ? (
          <section
            className="grid grid-cols-1 lg:grid-cols-3 gap-4 pb-2 animate-fade-in"
            aria-label="Kanban task board"
          >
            {[
              { status: 'Pending', dotClass: 'bg-warning' },
              { status: 'In Progress', dotClass: 'bg-primary' },
              { status: 'Completed', dotClass: 'bg-success' },
            ].map((column) => {
              const columnTasks = tasks.filter((t) => t.status === column.status);
              return (
                <div
                  key={column.status}
                  className="bg-slate-100/75 border border-slate-200 rounded-xl p-3 flex flex-col gap-3 min-h-[220px]"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${column.dotClass}`}
                        aria-hidden="true"
                      />
                      <h2 className="text-sm font-bold text-slate-800">{column.status}</h2>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-secondary">
                      {columnTasks.length}
                    </span>
                  </div>

                  {columnTasks.length === 0 ? (
                    <p className="text-xs text-secondary text-center py-8 px-3 border border-dashed border-slate-300 rounded-lg bg-white/50">
                      No {column.status.toLowerCase()} tasks on this page.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {columnTasks.map((task, index) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          index={index}
                          viewMode="board"
                          onView={setViewingTask}
                          onEdit={openEditModal}
                          onRequestDelete={setTaskToDelete}
                          onQuickStatusChange={handleQuickStatusChange}
                          isUpdatingStatus={updatingTaskId === task._id}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        ) : (
          <section
            className={`pb-2 ${
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                : 'flex flex-col gap-3'
            }`}
            aria-label="Task list"
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                viewMode={viewMode}
                onView={setViewingTask}
                onEdit={openEditModal}
                onRequestDelete={setTaskToDelete}
                onQuickStatusChange={handleQuickStatusChange}
                isUpdatingStatus={updatingTaskId === task._id}
              />
            ))}
          </section>
        )}
      </div>

      {/* Pinned pagination bar */}
      {!isLoading && tasks.length > 0 && (
        <div className="shrink-0">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalTasks={pagination.totalTasks}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Floating animated CRUD toast popup */}
      {feedbackMessage && (
        <div
          key={feedbackMessage}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 overflow-hidden rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-xl animate-toast-in"
          role="status"
        >
          <div className="px-4 py-3 flex items-center justify-between sm:justify-start gap-3">
            <span
              className="w-5 h-5 rounded-full bg-success text-white inline-flex items-center justify-center text-xs shrink-0"
              aria-hidden="true"
            >
              ✓
            </span>
            <span>{feedbackMessage}</span>
            <button
              type="button"
              className="text-slate-300 hover:text-white text-lg leading-none cursor-pointer ml-1"
              onClick={() => setFeedbackMessage('')}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
          <div className="h-0.5 w-full bg-success animate-toast-bar" />
        </div>
      )}

      <TaskDetailModal
        task={viewingTask}
        onClose={() => setViewingTask(null)}
        onEdit={openEditModal}
        onRequestDelete={setTaskToDelete}
      />

      {isFormOpen && (
        <TaskForm
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
          isSubmitting={isSubmitting}
          serverError={formError}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setTaskToDelete(null);
          }
        }}
      />
    </main>
  );
}
