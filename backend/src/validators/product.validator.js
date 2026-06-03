import { body } from 'express-validator';

export const productBodyRules = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('category').trim().notEmpty().withMessage('category is required'),
  body('price').isFloat({ min: 0 }).withMessage('price must be >= 0'),
  body('quantity').isInt({ min: 0 }).withMessage('quantity must be >= 0'),
  body('destinationCountry').trim().notEmpty().withMessage('destinationCountry is required'),
];
