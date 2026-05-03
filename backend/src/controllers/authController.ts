import type { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const session = await authService.login(input.email, input.password);

  if (!session) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }

  return res.json(session);
}

