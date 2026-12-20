import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const ALLOWED_ADMIN_ROLES = ['super_admin', 'admin'];

export const adminAuthGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token =
    localStorage.getItem('mediaglow_client_token') ||
    localStorage.getItem('mediaglow_token') ||
    sessionStorage.getItem('mediaglow_client_token') ||
    sessionStorage.getItem('mediaglow_token');
  const userStr = localStorage.getItem('mediaglow_user') || sessionStorage.getItem('mediaglow_user');

  if (!token || token.startsWith('demo_') || !userStr) {
    router.navigate(['/login']);
    return false;
  }

  try {
    const user = JSON.parse(userStr);
    if (!user || !ALLOWED_ADMIN_ROLES.includes(user.role)) {
      router.navigate(['/login']);
      return false;
    }
    return true;
  } catch {
    router.navigate(['/login']);
    return false;
  }
};
