import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate } from '../middleware/auth.js';
import * as inventoryController from '../controllers/inventoryController.js';
import * as orderController from '../controllers/orderController.js';

export const catalogRoutes = Router();

catalogRoutes.use(authenticate);
catalogRoutes.get('/products', asyncHandler(inventoryController.listProducts));
catalogRoutes.get('/warehouses', asyncHandler(inventoryController.listWarehouses));
catalogRoutes.get('/customers', asyncHandler(orderController.listCustomers));

