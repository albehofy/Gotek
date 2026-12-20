import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userStr = localStorage.getItem('mediaglow_user') || sessionStorage.getItem('mediaglow_user');
  const token =
    localStorage.getItem('mediaglow_client_token') ||
    localStorage.getItem('mediaglow_token') ||
    sessionStorage.getItem('mediaglow_client_token') ||
    sessionStorage.getItem('mediaglow_token');

  if (!userStr || !token || token.startsWith('demo_')) {
    localStorage.removeItem('mediaglow_client_token');
    localStorage.removeItem('mediaglow_token');
    localStorage.removeItem('mediaglow_user');
    sessionStorage.removeItem('mediaglow_client_token');
    sessionStorage.removeItem('mediaglow_token');
    sessionStorage.removeItem('mediaglow_user');
    router.navigate(['/login']);
    return false;
  }

  try {
    const user = JSON.parse(userStr);
    if (!user || !user.role) {
      router.navigate(['/login']);
      return false;
    }
  } catch {
    router.navigate(['/login']);
    return false;
  }

  return true;
};
