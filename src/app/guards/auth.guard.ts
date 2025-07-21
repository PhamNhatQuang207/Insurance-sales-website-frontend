import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { CanActivateFn } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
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
      
      if (isAuth) {
        resolve(true);
      } else {
        console.log('Auth guard: Access denied, redirecting to home');
        // If not authenticated, redirect to home page
        router.navigate(['/']);
        if (typeof window !== 'undefined' && window.alert) {
          window.alert('Vui lòng đăng nhập để truy cập trang này!');
        }
        resolve(false);
      }
    }, 200);
  });
};
