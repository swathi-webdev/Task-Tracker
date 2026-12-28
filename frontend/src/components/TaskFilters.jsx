const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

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
    <section className="filters-bar" aria-label="Task search and filters">
      <div className="filter-group filter-search">
        <label htmlFor="task-search" className="sr-only">
          Search tasks by title
        </label>
        <input
          id="task-search"
          type="search"
          className="form-input"
          placeholder="Search tasks by title..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="filter-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="filter-status"
          className="form-select"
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

      <div className="filter-group">
        <label htmlFor="filter-priority" className="sr-only">
          Filter by priority
        </label>
        <select
          id="filter-priority"
          className="form-select"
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

      <div className="filter-group">
        <label htmlFor="sort-tasks" className="sr-only">
          Sort tasks
        </label>
        <select
          id="sort-tasks"
          className="form-select"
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
          className="btn btn-ghost btn-sm"
          onClick={onResetFilters}
        >
          Reset
        </button>
      )}
    </section>
  );
}
