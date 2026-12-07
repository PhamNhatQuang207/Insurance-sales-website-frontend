import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

function createJwt(payload: Record<string, unknown>): string {
  const encode = (obj: unknown) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS512', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('stores JWT tokens, decodes .NET claims into signals, and clears on logout', () => {
    const accessToken = createJwt({
      Id: '42',
      Username: 'admin01',
      FullName: 'Nguyen Admin',
      Email: 'admin@bic.vn',
      [ROLE_CLAIM]: 'Admin',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    service.login({ username: 'admin01', password: 'Secret#123' }).subscribe();

    const req = httpMock.expectOne('http://localhost:8080/Auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ accessToken, refreshToken: 'refresh-xyz' });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isAdmin()).toBeTrue();
    expect(service.userInitial()).toBe('N');
    expect(service.currentUser()).toEqual({
      id: 42,
      username: 'admin01',
      fullname: 'Nguyen Admin',
      email: 'admin@bic.vn',
      role: 'Admin',
    });

    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isAdmin()).toBeFalse();
    expect(service.currentUser()).toBeNull();
    expect(service.getAccessToken()).toBeNull();
  });
});
