import type { Request } from 'express';
import type { UserRole } from '../users/user.schema.js';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  // missing on public routes
  user?: AuthenticatedUser;
}
