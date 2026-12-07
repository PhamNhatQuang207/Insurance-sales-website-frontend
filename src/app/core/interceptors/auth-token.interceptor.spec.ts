import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { authTokenInterceptor } from './auth-token.interceptor';

function createJwt(id: number, expOffsetSeconds: number): string {
  const encode = (obj: unknown) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS512', typ: 'JWT' })}.${encode({
    Id: String(id),
    Username: 'tester',
    FullName: 'Tester',
    Email: 'tester@bic.vn',
    exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
  })}.sig`;
}

describe('authTokenInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        {
          provide: NotificationService,
          useValue: jasmine.createSpyObj<NotificationService>('NotificationService', [
            'success',
            'error',
            'warning',
            'info',
          ]),
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('attaches Bearer token to API requests and skips config.json', () => {
    const token = createJwt(5, 3600);
    localStorage.setItem('accesstoken', token);

    http.get('http://localhost:8080/Cart/5').subscribe();
    const apiReq = httpMock.expectOne('http://localhost:8080/Cart/5');
    expect(apiReq.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    apiReq.flush({});

    http.get('config.json').subscribe();
    const configReq = httpMock.expectOne('config.json');
    expect(configReq.request.headers.has('Authorization')).toBeFalse();
    configReq.flush({ apiUrl: 'http://localhost:8080' });
  });

  it('refreshes the session and retries once on HTTP 401', () => {
    const staleToken = createJwt(7, -60);
    const freshToken = createJwt(7, 3600);
    localStorage.setItem('accesstoken', staleToken);
    localStorage.setItem('refreshtoken', 'old-refresh-token');

    let responseData: unknown;
    http.get('http://localhost:8080/Cart/7').subscribe((data) => {
      responseData = data;
    });

    const firstAttempt = httpMock.expectOne('http://localhost:8080/Cart/7');
    expect(firstAttempt.request.headers.get('Authorization')).toBe(`Bearer ${staleToken}`);
    firstAttempt.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    const refreshReq = httpMock.expectOne('http://localhost:8080/Auth/refresh-token');
    expect(refreshReq.request.body).toEqual({
      UserId: 7,
      refreshToken: 'old-refresh-token',
    });
    refreshReq.flush({ accessToken: freshToken, refreshToken: 'new-refresh-token' });

    const retryReq = httpMock.expectOne('http://localhost:8080/Cart/7');
    expect(retryReq.request.headers.get('Authorization')).toBe(`Bearer ${freshToken}`);
    retryReq.flush({ cartId: 1, items: [] });

    expect(responseData).toEqual({ cartId: 1, items: [] });
  });
});
