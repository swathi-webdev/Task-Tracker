const { validationResult } = require('express-validator');

/**
 * Checks express-validator results and returns a consistent 400 error payload
 * when any validation rule fails.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  return next();
};

module.exports = validateRequest;
