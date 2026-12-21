import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { UserSession, type UserRole } from './user-session';

// only here for navigation, the API is what really protects the data
export function requireRole(role: UserRole): CanActivateFn {
  return () => inject(UserSession).user().role === role || inject(Router).createUrlTree(['/']);
}
