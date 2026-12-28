const express = require('express');
const {
  createTask,
  getTasks,
  getTaskSummary,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const {
  taskIdParamValidator,
  createTaskValidator,
  updateTaskValidator,
  taskQueryValidator,
} = require('../validators/taskValidator');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all task endpoints
router.use(protect);

// Note: /summary must come before /:id so Express does not treat "summary" as an ID
router.get('/summary', getTaskSummary);
router.get('/', taskQueryValidator, validateRequest, getTasks);
router.get('/:id', taskIdParamValidator, validateRequest, getTaskById);
router.post('/', createTaskValidator, validateRequest, createTask);
router.put(
  '/:id',
  taskIdParamValidator,
  updateTaskValidator,
  validateRequest,
  updateTask
);
router.delete('/:id', taskIdParamValidator, validateRequest, deleteTask);

module.exports = router;
