import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as reportController from '../controllers/reportController.js';

export const reportRoutes = Router();

reportRoutes.use(authenticate, authorize('ADMIN', 'MANAGER'));
reportRoutes.get('/dashboard', asyncHandler(reportController.dashboard));
reportRoutes.get('/reports', asyncHandler(reportController.reports));
reportRoutes.get('/warehouse/:id', asyncHandler(reportController.warehouseReport));

