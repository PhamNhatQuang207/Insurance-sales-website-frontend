import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { CanActivateFn } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  // If running on server-side, allow access (authentication will be checked on client-side)
  if (!isPlatformBrowser(platformId)) {
    return true;
  }
  
  // Add a small delay to ensure localStorage is fully loaded during page reload
  return new Promise<boolean>((resolve) => {
    setTimeout(() => {
      const isAuth = authService.isAuthenticated();
      const userDetail = authService.getUserDetail();
      const isAdmin = userDetail && userDetail.roles === 'Admin';
      
      if (isAuth && isAdmin) {
        resolve(true);
      } else if (!isAuth) {
        console.log('Admin guard: Not authenticated, redirecting to home');
        router.navigate(['/']);
        if (typeof window !== 'undefined' && window.alert) {
          window.alert('Vui lòng đăng nhập để truy cập trang này!');
        }
        resolve(false);
      } else {
        console.log('Admin guard: Not admin role, redirecting to home');
        router.navigate(['/']);
        if (typeof window !== 'undefined' && window.alert) {
          window.alert('Bạn không có quyền truy cập trang này!');
        }
        resolve(false);
      }
    }, 200);
  });
};
