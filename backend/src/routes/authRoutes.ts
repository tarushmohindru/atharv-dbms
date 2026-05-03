import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import * as authController from '../controllers/authController.js';

export const authRoutes = Router();

authRoutes.post('/login', asyncHandler(authController.login));

