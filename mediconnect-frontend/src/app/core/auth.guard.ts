import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ApiService } from './api.service';

// super small auth guard, just checks we have a token
export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const api = inject(ApiService);

  const token = api.getToken();
  if (!token) {
    console.log('no token, redirecting to login');
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  const requiredRoles = route.data && (route.data['roles'] as string[] | undefined);
  if (requiredRoles && requiredRoles.length) {
    const user = api.getCurrentUser();
    const role = user && user.role;
    if (!role || !requiredRoles.includes(role)) {
      console.log('role not allowed for this route', role, requiredRoles);
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
