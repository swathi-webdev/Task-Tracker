const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const VIEW_MODES = [
  { id: 'grid', label: 'Grid' },
  { id: 'list', label: 'List' },
  { id: 'board', label: 'Board' },
];

export default function TaskFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sortValue,
  onSortChange,
  viewMode,
  onViewModeChange,
  showStatusFilter = true,
}) {
  return (
    <section
      className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-nowrap lg:items-center gap-2.5 shadow-2xs"
      aria-label="Task search, filters, and view options"
    >
      <div className="relative col-span-2 sm:col-span-4 lg:flex-1 lg:min-w-[180px]">
        <label htmlFor="task-search" className="sr-only">
          Search tasks by title
        </label>
        <svg
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id="task-search"
          type="text"
          className={`form-control pl-9 ${searchInput ? 'pr-8' : 'lg:pr-10'}`}
          placeholder="Search tasks by title..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchInput ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 inline-flex items-center justify-center text-sm leading-none cursor-pointer transition-colors"
            aria-label="Clear search"
          >
            ×
          </button>
        ) : (
          <kbd
            className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            /
          </kbd>
        )}
      </div>

      {showStatusFilter && (
        <div className="col-span-1 sm:col-span-2 lg:w-36 lg:shrink-0">
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            className="form-control"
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
      )}

      <div
        className={`${
          showStatusFilter ? 'col-span-1 sm:col-span-2' : 'col-span-2 sm:col-span-2'
        } lg:w-36 lg:shrink-0`}
      >
        <label htmlFor="filter-priority" className="sr-only">
          Filter by priority
        </label>
        <select
          id="filter-priority"
          className="form-control"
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

      <div className="col-span-2 sm:col-span-2 lg:w-44 lg:shrink-0">
        <label htmlFor="sort-tasks" className="sr-only">
          Sort tasks
        </label>
        <select
          id="sort-tasks"
          className="form-control"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="dueDate:asc">Due date (earliest)</option>
          <option value="dueDate:desc">Due date (latest)</option>
        </select>
      </div>

      <div className="col-span-2 sm:col-span-2 flex items-center justify-end lg:ml-auto lg:shrink-0">
        <div
          className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5"
          role="group"
          aria-label="Layout view mode"
        >
          {VIEW_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold text-center cursor-pointer transition-all ${
                viewMode === mode.id
                  ? 'bg-white text-primary shadow-2xs'
                  : 'text-secondary hover:text-slate-900'
              }`}
              onClick={() => onViewModeChange(mode.id)}
              aria-pressed={viewMode === mode.id}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
