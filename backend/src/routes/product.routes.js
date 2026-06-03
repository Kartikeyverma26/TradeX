import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { productBodyRules } from '../validators/product.validator.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', productController.getAll);
router.get('/page', productController.getPage);
router.get('/search', productController.search);
router.get('/stats', productController.getStats);
router.post('/', productBodyRules, validate, productController.create);
router.put('/:id', productBodyRules, validate, productController.update);
router.delete('/:id', productController.remove);

export default router;
