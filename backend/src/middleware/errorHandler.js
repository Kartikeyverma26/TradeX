import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (statusCode >= 500) {
    logger.error(message, { stack: err.stack, path: req.originalUrl });
  }

  const body = { message };
  if (err.details) body.errors = err.details;

  res.status(statusCode).json(body);
}
