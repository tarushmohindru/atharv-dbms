import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRoutes } from './routes/authRoutes.js';
import { catalogRoutes } from './routes/catalogRoutes.js';
import { inventoryRoutes } from './routes/inventoryRoutes.js';
import { orderRoutes } from './routes/orderRoutes.js';
import { reportRoutes } from './routes/reportRoutes.js';
import { shipmentRoutes } from './routes/shipmentRoutes.js';
import { supplierRoutes } from './routes/supplierRoutes.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/analytics', reportRoutes);
app.use('/api/suppliers', supplierRoutes);

app.use(errorHandler);

