import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let notificationSpy: jasmine.SpyObj<NotificationService>;
  let router: Router;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'ensureAuthenticated',
      'openAuthModal',
    ]);
    notificationSpy = jasmine.createSpyObj<NotificationService>('NotificationService', [
      'success',
      'error',
      'warning',
      'info',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    });

    router = TestBed.inject(Router);
  });

  it('allows activation when authenticated', (done) => {
    authServiceSpy.ensureAuthenticated.and.returnValue(of(true));

    const result$ = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    if (typeof result$ === 'object' && result$ !== null && 'subscribe' in result$) {
      result$.subscribe((allowed) => {
        expect(allowed).toBeTrue();
        expect(authServiceSpy.openAuthModal).not.toHaveBeenCalled();
        done();
      });
    }
  });

  it('redirects to home and opens auth modal when unauthenticated', (done) => {
    authServiceSpy.ensureAuthenticated.and.returnValue(of(false));

    const result$ = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    if (typeof result$ === 'object' && result$ !== null && 'subscribe' in result$) {
      result$.subscribe((result) => {
        expect(result instanceof UrlTree).toBeTrue();
        expect(router.serializeUrl(result as UrlTree)).toBe('/');
        expect(notificationSpy.warning).toHaveBeenCalled();
        expect(authServiceSpy.openAuthModal).toHaveBeenCalled();
        done();
      });
    }
  });
});
