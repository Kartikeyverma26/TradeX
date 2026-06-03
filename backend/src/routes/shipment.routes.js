import { Router } from 'express';
import * as shipmentController from '../controllers/shipment.controller.js';
import { shipmentBodyRules } from '../validators/shipment.validator.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', shipmentController.getPage);
router.get('/all', shipmentController.getAll);
router.get('/stats', shipmentController.getStats);
router.post('/', shipmentBodyRules, validate, shipmentController.create);
router.put('/:id', shipmentBodyRules, validate, shipmentController.update);
router.delete('/:id', shipmentController.remove);

export default router;
