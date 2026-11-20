import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

/**
 * عند رجوع 401 (Unauthenticated) من الـ API — التوكن منتهي أو غير صالح —
 * بنمسح بيانات الجلسة ونعمل logout ونرجّع المستخدم لصفحة تسجيل الدخول.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.includes('/login')) {
        localStorage.removeItem('mediaglow_client_token');
        localStorage.removeItem('mediaglow_token');
        localStorage.removeItem('mediaglow_user');
        sessionStorage.removeItem('mediaglow_token');
        if (!router.url.startsWith('/login')) {
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
