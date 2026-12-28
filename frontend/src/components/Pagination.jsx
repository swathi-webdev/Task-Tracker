export default function Pagination({
  currentPage,
  totalPages,
  totalTasks,
  limit,
  onPageChange,
}) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, totalTasks);

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <nav className="pagination" aria-label="Task pagination">
      <p className="pagination-info">
        Showing {startItem}–{endItem} of {totalTasks} tasks
      </p>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>

        <div className="pagination-pages">
          {pages.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              className={`btn btn-sm ${
                pageNumber === currentPage ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => onPageChange(pageNumber)}
              aria-current={pageNumber === currentPage ? 'page' : undefined}
            >
              {pageNumber}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
