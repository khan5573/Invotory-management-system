const { AppError } = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;
  const code = isAppError ? err.code : 'INTERNAL_ERROR';

  const payload = {
    success: false,
    code,
    message: isAppError ? err.message : 'Something went wrong',
  };

  if (isAppError && err.details !== undefined) payload.details = err.details;
  if (process.env.NODE_ENV !== 'production' && !isAppError) payload.stack = err.stack;

  res.status(statusCode).json(payload);
}

module.exports = { errorHandler };

