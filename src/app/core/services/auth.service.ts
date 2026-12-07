import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import {
  AuthenticatedUser,
  LoginResponse,
  RefreshTokenRequest,
  UserLoginDto,
  UserRegisterDto,
} from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'accesstoken';
const REFRESH_TOKEN_KEY = 'refreshtoken';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  private refreshRequest$: Observable<boolean> | null = null;

  private readonly currentUserSignal = signal<AuthenticatedUser | null>(this.readInitialUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'Admin');
  readonly userInitial = computed(() => {
    const user = this.currentUserSignal();
    const display = user?.fullname?.trim() || user?.username?.trim() || 'U';
    return display.charAt(0).toUpperCase();
  });

  readonly authModalOpen = signal(false);

  openAuthModal(): void {
    this.authModalOpen.set(true);
  }

  closeAuthModal(): void {
    this.authModalOpen.set(false);
  }

  register(dto: UserRegisterDto): Observable<unknown> {
    return this.http.post(this.appConfig.buildUrl('/Auth/register'), dto);
  }

  login(dto: UserLoginDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.appConfig.buildUrl('/Auth/login'), dto).pipe(
      tap((response) => {
        if (response?.accessToken && response?.refreshToken) {
          this.storeTokens(response.accessToken, response.refreshToken);
          this.currentUserSignal.set(this.decodeUser(response.accessToken, false));
        }
      }),
    );
  }

  ensureAuthenticated(): Observable<boolean> {
    const token = this.getAccessToken();
    if (!token) {
      this.currentUserSignal.set(null);
      return of(false);
    }

    const activeUser = this.decodeUser(token, false);
    if (activeUser) {
      this.currentUserSignal.set(activeUser);
      return of(true);
    }

    if (this.getRefreshToken()) {
      return this.refreshSession();
    }

    this.logout();
    return of(false);
  }

  refreshSession(): Observable<boolean> {
    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    const refreshToken = this.getRefreshToken();
    const token = this.getAccessToken();
    const userFromToken = token ? this.decodeUser(token, true) : null;

    if (!refreshToken || !userFromToken) {
      this.logout();
      return of(false);
    }

    const payload: RefreshTokenRequest = {
      UserId: userFromToken.id,
      refreshToken,
    };

    this.refreshRequest$ = this.http
      .post<LoginResponse>(this.appConfig.buildUrl('/Auth/refresh-token'), payload)
      .pipe(
        map((response) => {
          if (response?.accessToken && response?.refreshToken) {
            this.storeTokens(response.accessToken, response.refreshToken);
            this.currentUserSignal.set(this.decodeUser(response.accessToken, false));
            return true;
          }
          this.logout();
          return false;
        }),
        catchError(() => {
          this.logout();
          return of(false);
        }),
        finalize(() => {
          this.refreshRequest$ = null;
        }),
        shareReplay(1),
      );

    return this.refreshRequest$;
  }

  logout(): void {
    if (this.hasStorage()) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
    this.currentUserSignal.set(null);
  }

  getAccessToken(): string | null {
    if (!this.hasStorage()) {
      return null;
    }
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    if (!this.hasStorage()) {
      return null;
    }
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  private readInitialUser(): AuthenticatedUser | null {
    const token = this.getAccessToken();
    if (!token) {
      return null;
    }
    return this.decodeUser(token, false);
  }

  private decodeUser(token: string, allowExpired: boolean): AuthenticatedUser | null {
    try {
      const decoded = jwtDecode<Record<string, unknown>>(token);
      const exp = typeof decoded['exp'] === 'number' ? decoded['exp'] * 1000 : null;
      if (!allowExpired && exp !== null && Date.now() >= exp) {
        return null;
      }

      const parsedId = Number(decoded['Id']);
      if (!Number.isFinite(parsedId) || parsedId <= 0) {
        return null;
      }

      return {
        id: parsedId,
        username: String(decoded['Username'] ?? ''),
        fullname: String(decoded['FullName'] ?? ''),
        email: String(decoded['Email'] ?? ''),
        role: String(decoded[ROLE_CLAIM] ?? 'User'),
      };
    } catch {
      return null;
    }
  }

  private storeTokens(accessToken: string, refreshToken: string): void {
    if (this.hasStorage()) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  }

  private hasStorage(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }
}
