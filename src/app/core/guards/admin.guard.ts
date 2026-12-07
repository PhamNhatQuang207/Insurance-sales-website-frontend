import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return authService.ensureAuthenticated().pipe(
    map((isAuth) => {
      if (!isAuth) {
        notifications.warning('Vui lòng đăng nhập để truy cập trang này.');
        authService.openAuthModal();
        return router.createUrlTree(['/']);
      }

      if (!authService.isAdmin()) {
        notifications.error('Bạn không có quyền quản trị để truy cập trang này.');
        return router.createUrlTree(['/']);
      }

      return true;
    }),
  );
};
