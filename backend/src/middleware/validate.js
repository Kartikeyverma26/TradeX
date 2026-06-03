import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export function validate(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(new AppError('Validation failed', 400, details));
  }
  next();
}
