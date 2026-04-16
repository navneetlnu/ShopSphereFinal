import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
 
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
 
  const allowedRoles: string[] = route.data['roles'] || [];
 
  // Normalize: trim whitespace and lowercase both sides
  const userRole = (authService.getRole() || '').toLowerCase().trim();
  const allowedLower = allowedRoles.map(r => r.toLowerCase().trim());
 
  console.log('[RoleGuard] userRole:', userRole, '| allowedRoles:', allowedLower);
 
  if (userRole && allowedLower.includes(userRole)) {
    return true;
  }
 
  console.warn('[RoleGuard] Access denied — redirecting to login');
  router.navigate(['/login']);
  return false;
};
 