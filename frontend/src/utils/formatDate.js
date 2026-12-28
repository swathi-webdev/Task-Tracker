/**
 * Formats an ISO date string into a concise readable date (e.g. "Dec 28, 2026").
 * Returns "No due date" when empty.
 */
export function formatDate(dateString) {
  if (!dateString) {
    return 'No due date';
  }

  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Invalid date';
  }

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Converts an ISO date string to YYYY-MM-DD for HTML <input type="date">.
 */
export function toDateInputValue(dateString) {
  if (!dateString) {
    return '';
  }

  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return parsed.toISOString().split('T')[0];
}

/**
 * Returns true if a task's due date (UTC calendar day) is earlier than today
 * and the task is not yet completed.
 */
export function isTaskOverdue(dueDate, status) {
  if (!dueDate || status === 'Completed') {
    return false;
  }

  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) {
    return false;
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueUtc = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return dueUtc < todayUtc;
}
