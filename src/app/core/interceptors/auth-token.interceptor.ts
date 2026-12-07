import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.endsWith('config.json') || req.url.includes('/config.json')) {
    return next(req);
  }

  const authService = inject(AuthService);
  const notifications = inject(NotificationService);

  const token = authService.getAccessToken();
  const authorizedReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(authorizedReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !req.url.includes('/Auth/') &&
        authService.getRefreshToken()
      ) {
        return authService.refreshSession().pipe(
          switchMap((refreshed) => {
            if (!refreshed) {
              notifications.warning('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
              authService.openAuthModal();
              return throwError(() => error);
            }

            const freshToken = authService.getAccessToken();
            const retriedReq = freshToken
              ? req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${freshToken}`,
                  },
                })
              : req;

            return next(retriedReq);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
};
