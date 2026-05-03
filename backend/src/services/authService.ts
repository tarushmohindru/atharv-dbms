import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import type { AuthUser } from '../types/auth.js';

interface UserRow {
  user_id: number;
  name: string;
  email: string;
  password_hash: string;
  role: AuthUser['role'];
  supplier_id: number | null;
}

export async function login(email: string, password: string) {
  const result = await query<UserRow>(
    `SELECT user_id, name, email, password_hash, role, supplier_id
     FROM users
     WHERE email = $1 AND active = true`,
    [email]
  );

  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return null;
  }

  const payload: AuthUser = {
    userId: Number(user.user_id),
    email: user.email,
    role: user.role,
    supplierId: user.supplier_id === null ? null : Number(user.supplier_id)
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn']
  });
  return {
    token,
    user: {
      ...payload,
      name: user.name
    }
  };
}
