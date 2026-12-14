
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const roleGuard: CanActivateFn = (route, state) => {

  const router = inject(Router);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // Check whether user is logged in
  if (!token) {
    return router.createUrlTree(['/login']);
  }

  // Get allowed roles from route configuration
  const allowedRoles: string[] = route.data['roles'] || [];

  // Check user role
  if (allowedRoles.includes(role || '')) {
    return true;
  }

  // Unauthorized role
  return router.createUrlTree(['/']);
};
