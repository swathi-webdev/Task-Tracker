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
 * Returns YYYY-MM-DD offset from today by `daysOffset` days (UTC calendar day).
 */
export function getOffsetDateInputValue(daysOffset = 0) {
  const now = new Date();
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset)
  );
  return target.toISOString().split('T')[0];
}

function getCalendarDayDelta(dueDate) {
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) {
    return null;
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueUtc = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return Math.round((dueUtc - todayUtc) / (24 * 60 * 60 * 1000));
}

/**
 * Returns true if a task's due date (UTC calendar day) is earlier than today
 * and the task is not yet completed.
 */
export function isTaskOverdue(dueDate, status) {
  if (!dueDate || status === 'Completed') {
    return false;
  }
  const delta = getCalendarDayDelta(dueDate);
  return delta !== null && delta < 0;
}

/**
 * Returns true if a task is due today (UTC calendar day) and not yet completed.
 */
export function isTaskDueToday(dueDate, status) {
  if (!dueDate || status === 'Completed') {
    return false;
  }
  return getCalendarDayDelta(dueDate) === 0;
}
