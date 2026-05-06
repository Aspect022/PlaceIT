import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { UserRole } from '../../shared/models/domain.models';
import { AuthService } from '../services/auth.service';

export function roleGuard(roles: UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.currentUser();

    if (!user) {
      return router.createUrlTree(['/auth/login']);
    }

    if (!roles.includes(user.role)) {
      return router.createUrlTree([auth.homeFor(user.role)]);
    }

    return true;
  };
}
