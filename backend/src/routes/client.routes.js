import { Router } from 'express';
import * as clientController from '../controllers/client.controller.js';
import { clientBodyRules } from '../validators/client.validator.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', clientController.getAll);
router.post('/', clientBodyRules, validate, clientController.create);
router.put('/:id', clientBodyRules, validate, clientController.update);
router.delete('/:id', clientController.remove);

export default router;
