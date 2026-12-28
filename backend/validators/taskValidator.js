const { body, param, query } = require('express-validator');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');

const taskIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid task ID format'),
];

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isString()
    .withMessage('Task title must be text')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),

  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),

  body('dueDate')
    .optional({ values: 'falsy' })
    .isISO8601({ strict: true })
    .withMessage('Due date must be a valid ISO-8601 date'),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isString()
    .withMessage('Task title must be text')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),

  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),

  body('dueDate')
    .optional({ values: 'falsy' })
    .isISO8601({ strict: true })
    .withMessage('Due date must be a valid ISO-8601 date'),
];

const taskQueryValidator = [
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Search query must be text')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters'),

  query('status')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Status filter must be text')
    .isIn(TASK_STATUSES)
    .withMessage(`Status filter must be one of: ${TASK_STATUSES.join(', ')}`),

  query('priority')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Priority filter must be text')
    .isIn(TASK_PRIORITIES)
    .withMessage(`Priority filter must be one of: ${TASK_PRIORITIES.join(', ')}`),
];

module.exports = {
  taskIdParamValidator,
  createTaskValidator,
  updateTaskValidator,
  taskQueryValidator,
};
