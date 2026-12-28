import { useCallback, useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import TaskForm from '../components/TaskForm';
import {
  createTask,
  deleteTask,
  getTasks,
  getTaskSummary,
  updateTask,
} from '../services/taskService';

const PAGE_LIMIT = 6;

export default function Dashboard() {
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

  // Query state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortValue, setSortValue] = useState('createdAt:desc');
  const [page, setPage] = useState(1);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  // Debounce search input to reduce unnecessary API requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchSummary = useCallback(async () => {
    const response = await getTaskSummary();
    setSummary(response.data);
  }, []);

  const fetchTasks = useCallback(async () => {
    const [sortBy, order] = sortValue.split(':');
    const response = await getTasks({
      search: debouncedSearch,
      status: statusFilter,
      priority: priorityFilter,
      sortBy,
      order,
      page,
      limit: PAGE_LIMIT,
    });

    setTasks(response.data.tasks);
    setPagination(response.data.pagination);
  }, [debouncedSearch, statusFilter, priorityFilter, sortValue, page]);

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
    searchInput.trim() || statusFilter || priorityFilter || sortValue !== 'createdAt:desc'
  );

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePriorityChange = (value) => {
    setPriorityFilter(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSortValue(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortValue('createdAt:desc');
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setFormError(null);
    setIsFormOpen(true);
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
    setIsSubmitting(true);
    setFormError(null);

    try {
      if (editingTask?._id) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
        setPage(1);
      }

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

  const handleDeleteTask = async (taskId) => {
    setDeletingTaskId(taskId);
    setPageError('');

    try {
      await deleteTask(taskId);

      // Step back one page if the last item on a non-first page was deleted
      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadDashboardData();
      }
    } catch (error) {
      setPageError(error.response?.data?.message || 'Failed to delete task.');
    } finally {
      setDeletingTaskId(null);
    }
  };

  return (
    <main className="w-full max-w-5xl mx-auto px-5 pt-8 pb-12 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Task Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track priorities, due dates, and completion progress in one place.
          </p>
        </div>

        <button
          type="button"
          className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer transition"
          onClick={openCreateModal}
        >
          + New Task
        </button>
      </div>

      {/* Summary metrics from GET /api/tasks/summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Task summary">
        <div className="bg-white border border-slate-200 border-t-[3px] border-t-slate-300 rounded-xl px-4.5 py-4 shadow-xs flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Tasks
          </span>
          <strong className="text-3xl font-bold leading-none text-slate-900">
            {summary.totalTasks}
          </strong>
        </div>
        <div className="bg-white border border-slate-200 border-t-[3px] border-t-amber-600 rounded-xl px-4.5 py-4 shadow-xs flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pending
          </span>
          <strong className="text-3xl font-bold leading-none text-slate-900">
            {summary.pendingCount}
          </strong>
        </div>
        <div className="bg-white border border-slate-200 border-t-[3px] border-t-blue-600 rounded-xl px-4.5 py-4 shadow-xs flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            In Progress
          </span>
          <strong className="text-3xl font-bold leading-none text-slate-900">
            {summary.inProgressCount}
          </strong>
        </div>
        <div className="bg-white border border-slate-200 border-t-[3px] border-t-green-600 rounded-xl px-4.5 py-4 shadow-xs flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Completed
          </span>
          <strong className="text-3xl font-bold leading-none text-slate-900">
            {summary.completedCount}
          </strong>
        </div>
      </section>

      <TaskFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={statusFilter}
        onStatusChange={handleStatusChange}
        priority={priorityFilter}
        onPriorityChange={handlePriorityChange}
        sortValue={sortValue}
        onSortChange={handleSortChange}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {pageError && (
        <div className="-mt-1">
          <ErrorMessage message={pageError} onDismiss={() => setPageError('')} />
        </div>
      )}

      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center">
          <LoadingSpinner label="Loading tasks..." />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Create your first task to organize your upcoming work.'
          }
          actionLabel={hasActiveFilters ? 'Reset filters' : 'Create your first task'}
          onAction={hasActiveFilters ? handleResetFilters : openCreateModal}
        />
      ) : (
        <>
          <section className="flex flex-col gap-3" aria-label="Task list">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                isDeleting={deletingTaskId === task._id}
              />
            ))}
          </section>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalTasks={pagination.totalTasks}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </>
      )}

      {isFormOpen && (
        <TaskForm
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
          isSubmitting={isSubmitting}
          serverError={formError}
        />
      )}
    </main>
  );
}
