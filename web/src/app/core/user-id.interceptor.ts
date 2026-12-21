import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from './api-url';
import { UserSession } from './user-session';

export const userIdInterceptor: HttpInterceptorFn = (request, next) => {
  // never send the user id to a third party
  if (!request.url.startsWith(`${API_URL}/`)) return next(request);

  const { id } = inject(UserSession).user();
  return next(request.clone({ setHeaders: { 'x-user-id': id } }));
};
