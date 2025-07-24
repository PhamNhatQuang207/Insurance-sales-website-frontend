import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { UserCreateDto } from '../interface/user-create-dto';
import { UserLoginDto } from '../interface/user-login-dto';
import { LoginResponse } from '../interface/login-response';
import { RefreshTokenRequest } from '../interface/refresh-token';
import { jwtDecode } from 'jwt-decode';
import { map, catchError } from 'rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiURL: string = '';
  private accessToken = 'accesstoken';
  private refreshToken = 'refreshtoken';
  private isRefreshing = false; // Flag to prevent multiple refresh attempts
  
  // Move BehaviorSubject declarations to the top
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    // Delay API URL initialization until config is loaded
    this.initializeApiUrl();
    // Initialize after constructor to avoid localStorage issues
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      // Simple check without calling isLoggedIn() to avoid circular dependency
      const token = localStorage.getItem(this.accessToken);
      this.isAuthenticatedSubject.next(!!token);
    }
  }

  private initializeApiUrl(): void {
    try {
      this.apiURL = `${this.appConfigService.config.apiUrl}/Auth`;
    } catch (error) {
      // Config not loaded yet, will be set when methods are called
      console.warn('Config not loaded yet, will initialize API URL when needed');
    }
  }

  private ensureApiUrl(): void {
    if (!this.apiURL) {
      try {
        this.apiURL = `${this.appConfigService.config.apiUrl}/Auth`;
      } catch (error) {
        throw new Error('AppConfig is not loaded. Cannot make API calls.');
      }
    }
  }
  register(User: UserCreateDto): Observable<any> {
    this.ensureApiUrl();
    return this.http.post<any>(`${this.apiURL}/register`, User);
  }
  login(User: UserLoginDto): Observable<LoginResponse> {
    this.ensureApiUrl();
    return this.http.post<LoginResponse>(`${this.apiURL}/login`, User)
    .pipe(
      map(response => {
        if (response && response.accessToken && response.refreshToken) {
          if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
            localStorage.setItem(this.accessToken, response.accessToken);
            localStorage.setItem(this.refreshToken, response.refreshToken);
          }
          this.isAuthenticatedSubject.next(true);
        }
        return response;
      })
    );
  }

  isLoggedIn = (): boolean => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return false;
    }
    const token = this.getToken();
    if(!token) {
      console.log('isLoggedIn: No token found');
      return false;
    }
    
    const isExpired = this.isTokenExpired();
    
    // If token is expired, try to refresh it proactively
    if (isExpired && !this.isRefreshing) {
      const refreshTokenValue = this.getRefreshToken();
      if (refreshTokenValue) {
        this.isRefreshing = true;
        this.tryRefreshToken().subscribe({
          next: (success) => {
            this.isRefreshing = false;
            if (success) {
              this.isAuthenticatedSubject.next(true);
            } else {
              console.log('isLoggedIn: Token refresh failed');
              this.isAuthenticatedSubject.next(false);
            }
          },
          error: (error) => {
            this.isRefreshing = false;
            console.error('isLoggedIn: Token refresh error', error);
            this.isAuthenticatedSubject.next(false);
          }
        });
        // Return true temporarily while refresh is happening
        return true;
      }
      return false;
    }
    
    // If already refreshing, return true temporarily
    if (isExpired && this.isRefreshing) {
      return true;
    }
    
    return true;
  };

  private isTokenExpired = (): boolean => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return true;
    }
    const token = this.getToken();
    if (!token) return true;
    
    try {
      const decoded = jwtDecode(token);
      const currentTime = Date.now();
      const expTime = decoded['exp']! * 1000;
      const isTokenExpired = currentTime > expTime;
      
      return isTokenExpired;
    } catch (error) {
      console.error('Error decoding token:', error);
      return true;
    }
  };
  
  // Simplified refresh method for use by interceptor
  tryRefreshToken(): Observable<boolean> {
    console.log('tryRefreshToken: Starting token refresh...');
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      console.log('tryRefreshToken: No refresh token found, logging out');
      this.logout();
      return of(false);
    }

    // Get user ID from the current access token
    const userDetail = this.getUserDetail();
    if (!userDetail || !userDetail.id) {
      console.error('tryRefreshToken: Cannot get user ID for token refresh');
      this.logout();
      return of(false);
    }

    const request: RefreshTokenRequest = {
      UserId: userDetail.id,
      refreshToken: refreshToken
    };

    this.ensureApiUrl();
    return this.http.post<LoginResponse>(`${this.apiURL}/refresh-token`, request).pipe(
      map(response => {
        if (response.accessToken && response.refreshToken) {
          this.storeTokens(response.accessToken, response.refreshToken);
          this.isAuthenticatedSubject.next(true);
          return true;
        }
        console.log('Token refresh failed - invalid response format');
        return false;
      }),
      catchError(error => {
        console.error('Token refresh failed:', error);
        this.logout();
        return of(false);
      })
    );
  }

  // Helper method to store tokens
  private storeTokens(accessToken: string, refreshToken: string): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem(this.accessToken, accessToken);
      localStorage.setItem(this.refreshToken, refreshToken);
    }
  }

  logout = (): void => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.accessToken);
      localStorage.removeItem(this.refreshToken);
    }
    this.isAuthenticatedSubject.next(false);
  };

  getToken = (): string | null => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem(this.accessToken) || null;
  };

  // Method to get refresh token
  getRefreshToken = (): string | null => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem(this.refreshToken) || null;
  };

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  getUserDetail = () => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    
    const token = this.getToken();
    if (!token) return null; // Return null instead of true when no token
    
    try {
      const decodedToken: any = jwtDecode(token);
      const UserDetail = {
        username: decodedToken.Username,
        id: decodedToken.Id,
        fullname: decodedToken.FullName,
        email: decodedToken.Email,
        roles: decodedToken["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
      };
      return UserDetail;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null; // Return null instead of true on error
    }
  };
}
