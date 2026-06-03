import { Router } from 'express';
import productRoutes from './product.routes.js';
import clientRoutes from './client.routes.js';
import shipmentRoutes from './shipment.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'exportnest-api' });
});

router.use('/products', productRoutes);
router.use('/clients', clientRoutes);
router.use('/shipments', shipmentRoutes);

export default router;
