import type { Request } from 'express';

export type UserRole = 'ADMIN' | 'MANAGER' | 'SUPPLIER';

export interface AuthUser {
  userId: number;
  email: string;
  role: UserRole;
  supplierId: number | null;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

