import { body } from 'express-validator';

export const clientBodyRules = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('companyName').trim().notEmpty().withMessage('companyName is required'),
  body('email').trim().isEmail().withMessage('valid email is required'),
  body('country').trim().notEmpty().withMessage('country is required'),
];
