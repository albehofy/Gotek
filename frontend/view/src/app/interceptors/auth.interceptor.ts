import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token =
    localStorage.getItem('mediaglow_client_token') ||
    localStorage.getItem('mediaglow_token') ||
    sessionStorage.getItem('mediaglow_client_token') ||
    sessionStorage.getItem('mediaglow_token');

  const authReq = token && !req.headers.has('Authorization')
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
    : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.includes('/login')) {
        localStorage.removeItem('mediaglow_client_token');
        localStorage.removeItem('mediaglow_token');
        localStorage.removeItem('mediaglow_user');
        sessionStorage.removeItem('mediaglow_client_token');
        sessionStorage.removeItem('mediaglow_token');
        sessionStorage.removeItem('mediaglow_user');
        if (router.url.startsWith('/controller-dashboard')) {
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
