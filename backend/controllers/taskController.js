const Task = require('../models/Task');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Escapes special regular-expression characters to prevent ReDoS or regex injection.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Safely parses query pagination and sorting parameters, falling back to
 * bounded defaults when parameters are missing or invalid.
 */
const parseListOptions = (queryParams) => {
  const rawPage = Number.parseInt(queryParams.page, 10);
  const rawLimit = Number.parseInt(queryParams.limit, 10);

  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : DEFAULT_PAGE;
  const limit =
    Number.isInteger(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const sortField = queryParams.sortBy === 'dueDate' ? 'dueDate' : 'createdAt';
  let sortDirection;
  if (queryParams.order === 'asc') {
    sortDirection = 1;
  } else if (queryParams.order === 'desc') {
    sortDirection = -1;
  } else {
    sortDirection = sortField === 'dueDate' ? 1 : -1;
  }

  return {
    page,
    limit,
    skip,
    sortOption:
      sortField === 'dueDate'
        ? { dueDate: sortDirection, createdAt: -1 }
        : { createdAt: sortDirection },
  };
};

/**
 * @desc    Create a new task for the authenticated user
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = asyncHandler(async (req, res) => {
  // Explicitly pick allowed fields (prevents mass assignment of `user`, etc.)
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title,
    description: description ?? '',
    status: status || 'Pending',
    priority: priority || 'Medium',
    dueDate: dueDate || null,
  });

  return res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: {
      task,
    },
  });
});

/**
 * @desc    Retrieve paginated, filtered, searched, and sorted tasks for the current user
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };

  if (typeof req.query.search === 'string' && req.query.search.trim().length > 0) {
    filter.title = {
      $regex: escapeRegex(req.query.search.trim()),
      $options: 'i',
    };
  }

  if (typeof req.query.status === 'string' && TASK_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  if (
    typeof req.query.priority === 'string' &&
    TASK_PRIORITIES.includes(req.query.priority)
  ) {
    filter.priority = req.query.priority;
  }

  const { page, limit, skip, sortOption } = parseListOptions(req.query);

  const [tasks, totalTasks] = await Promise.all([
    Task.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
    Task.countDocuments(filter),
  ]);

  const totalPages = totalTasks === 0 ? 0 : Math.ceil(totalTasks / limit);

  return res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully',
    data: {
      tasks,
      pagination: {
        page,
        limit,
        skip,
        totalTasks,
        totalPages,
        currentPage: page,
      },
    },
  });
});

/**
 * @desc    Aggregate task counts grouped by status for the authenticated user
 * @route   GET /api/tasks/summary
 * @access  Private
 */
const getTaskSummary = asyncHandler(async (req, res) => {
  const statusBreakdown = await Task.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        status: '$_id',
        count: 1,
      },
    },
  ]);

  const counts = {
    Pending: 0,
    'In Progress': 0,
    Completed: 0,
  };

  for (const entry of statusBreakdown) {
    if (Object.prototype.hasOwnProperty.call(counts, entry.status)) {
      counts[entry.status] = entry.count;
    }
  }

  const totalTasks = counts.Pending + counts['In Progress'] + counts.Completed;

  return res.status(200).json({
    success: true,
    message: 'Task summary retrieved successfully',
    data: {
      totalTasks,
      pendingCount: counts.Pending,
      inProgressCount: counts['In Progress'],
      completedCount: counts.Completed,
      statusBreakdown,
    },
  });
});

/**
 * @desc    Get a single task by ID (must belong to the authenticated user)
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).lean();

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
      errors: [],
    });
  }

  if (task.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this task',
      errors: [],
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Task retrieved successfully',
    data: {
      task,
    },
  });
});

/**
 * @desc    Update a task owned by the authenticated user
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
      errors: [],
    });
  }

  if (task.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this task',
      errors: [],
    });
  }

  // Only allow updates to permitted task fields
  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
  let hasChanges = false;

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      if (field === 'dueDate') {
        task.dueDate = req.body.dueDate ? req.body.dueDate : null;
      } else {
        task[field] = req.body[field];
      }
      hasChanges = true;
    }
  }

  if (!hasChanges) {
    return res.status(400).json({
      success: false,
      message: 'No valid updatable fields provided',
      errors: [],
    });
  }

  const updatedTask = await task.save();

  return res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: {
      task: updatedTask,
    },
  });
});

/**
 * @desc    Delete a task owned by the authenticated user
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
      errors: [],
    });
  }

  if (task.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this task',
      errors: [],
    });
  }

  await task.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: {
      id: req.params.id,
    },
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskSummary,
  getTaskById,
  updateTask,
  deleteTask,
};
