import type { Response } from 'express';
import type { AuthRequest } from '../types/auth.js';
import * as reportService from '../services/reportService.js';

export async function dashboard(_req: AuthRequest, res: Response) {
  return res.json(await reportService.getDashboardMetrics());
}

export async function reports(_req: AuthRequest, res: Response) {
  return res.json(await reportService.getReports());
}

export async function warehouseReport(req: AuthRequest, res: Response) {
  return res.json(await reportService.getWarehouseReport(Number(req.params.id)));
}

