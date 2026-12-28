const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const controlClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export default function TaskFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sortValue,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <section
      className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center gap-3"
      aria-label="Task search and filters"
    >
      <div className="flex-1 min-w-[220px]">
        <label htmlFor="task-search" className="sr-only">
          Search tasks by title
        </label>
        <input
          id="task-search"
          type="search"
          className={controlClass}
          placeholder="Search tasks by title..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="w-full sm:w-auto min-w-[150px]">
        <label htmlFor="filter-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="filter-status"
          className={controlClass}
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full sm:w-auto min-w-[150px]">
        <label htmlFor="filter-priority" className="sr-only">
          Filter by priority
        </label>
        <select
          id="filter-priority"
          className={controlClass}
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
        >
          <option value="">All priorities</option>
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full sm:w-auto min-w-[165px]">
        <label htmlFor="sort-tasks" className="sr-only">
          Sort tasks
        </label>
        <select
          id="sort-tasks"
          className={controlClass}
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="dueDate:asc">Due date (earliest)</option>
          <option value="dueDate:desc">Due date (latest)</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition"
          onClick={onResetFilters}
        >
          Reset
        </button>
      )}
    </section>
  );
}
