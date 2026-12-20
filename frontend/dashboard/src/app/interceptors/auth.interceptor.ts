import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toastService = inject(ToastService);

  const token =
    localStorage.getItem('mediaglow_client_token') ||
    localStorage.getItem('mediaglow_token') ||
    sessionStorage.getItem('mediaglow_client_token') ||
    sessionStorage.getItem('mediaglow_token');

  let authReq = req;
  if (token && !req.headers.has('Authorization')) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
  }

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && !req.url.includes('/login')) {
          localStorage.removeItem('mediaglow_client_token');
          localStorage.removeItem('mediaglow_token');
          localStorage.removeItem('mediaglow_user');
          sessionStorage.removeItem('mediaglow_client_token');
          sessionStorage.removeItem('mediaglow_token');
          sessionStorage.removeItem('mediaglow_user');
          if (!router.url.startsWith('/login')) {
            router.navigate(['/login']);
          }
        } else if (error.status === 403) {
          toastService.warning(error.error?.message || 'غير مصرح لك بتنفيذ هذا الإجراء');
        }
      }
      return throwError(() => error);
    })
  );
};
