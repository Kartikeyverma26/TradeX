import { body } from 'express-validator';

const statusValues = ['Pending', 'In Transit', 'Delivered'];

export const shipmentBodyRules = [
  body('productId').isInt({ min: 1 }).withMessage('productId is required'),
  body('clientId').isInt({ min: 1 }).withMessage('clientId is required'),
  body('shipmentDate').isISO8601().withMessage('shipmentDate must be a valid date (YYYY-MM-DD)'),
  body('status')
    .trim()
    .isIn(statusValues)
    .withMessage(`status must be one of: ${statusValues.join(', ')}`),
];
