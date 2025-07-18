import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../service/auth.service';
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip token for config.json requests to avoid circular dependency
  if (req.url.includes('config.json')) {
    return next(req);
  }
  
  // Only inject auth service for non-config requests
  const authService = inject(AuthService);
  const token = authService.getToken();
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  return next(req);
};
