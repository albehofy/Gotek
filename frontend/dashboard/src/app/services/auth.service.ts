import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  getToken(): string | null {
    const token =
      localStorage.getItem('mediaglow_client_token') ||
      localStorage.getItem('mediaglow_token') ||
      sessionStorage.getItem('mediaglow_client_token') ||
      sessionStorage.getItem('mediaglow_token');
    if (!token || token.startsWith('demo_')) {
      return null;
    }
    return token;
  }

  getUser(): any | null {
    const raw =
      localStorage.getItem('mediaglow_user') ||
      sessionStorage.getItem('mediaglow_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  getRole(): string {
    const user = this.getUser();
    return (user?.role || '').toString().toLowerCase().trim().replace(/[\s-]+/g, '_');
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    if (!user) return false;
    const normalized = role.toLowerCase().trim().replace(/[\s-]+/g, '_');
    if (this.getRole() === normalized) return true;
    if (Array.isArray(user.roles)) {
      return user.roles.some((r: any) => {
        const slug = (r?.slug || r?.name || '').toString().toLowerCase().trim().replace(/[\s-]+/g, '_');
        return slug === normalized;
      });
    }
    return false;
  }

  isSuperAdmin(): boolean {
    return this.hasRole('super_admin');
  }

  isAdmin(): boolean {
    return this.isSuperAdmin() || this.hasRole('admin');
  }

  isClient(): boolean {
    return this.hasRole('client');
  }

  isAdminOrManager(): boolean {
    return (
      this.isSuperAdmin() ||
      this.hasRole('admin') ||
      this.hasRole('manager') ||
      this.hasRole('department_manager') ||
      this.hasRole('account_manager')
    );
  }

  clearSession(): void {
    localStorage.removeItem('mediaglow_client_token');
    localStorage.removeItem('mediaglow_token');
    localStorage.removeItem('mediaglow_user');
    sessionStorage.removeItem('mediaglow_client_token');
    sessionStorage.removeItem('mediaglow_token');
    sessionStorage.removeItem('mediaglow_user');
  }
}
