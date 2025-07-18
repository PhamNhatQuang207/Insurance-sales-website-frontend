import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable, BehaviorSubject } from 'rxjs';
import { UserCreateDto } from '../interface/user-create-dto';
import { UserLoginDto } from '../interface/user-login-dto';
import { LoginResponse } from '../interface/login-response';
import { jwtDecode } from 'jwt-decode';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiURL: string;
  private accessToken = 'accesstoken';
  private refreshToken = 'refreshtoken';
  
  // Move BehaviorSubject declarations to the top
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Auth`;
    // Initialize after constructor to avoid localStorage issues
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      this.isAuthenticatedSubject.next(this.isLoggedIn());
    }
  }
  register(User: UserCreateDto): Observable<any> {
    return this.http.post<any>(`${this.apiURL}/register`, User);
  }
  login(User: UserLoginDto): Observable<LoginResponse> {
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
    if(!token) return false;
    return !this.isTokenExpired();
  };

  private isTokenExpired = (): boolean => {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return true;
    }
    const token = this.getToken();
    if (!token) return true;
    
    try {
      const decoded = jwtDecode(token);
      const isTokenExpired = Date.now() > decoded['exp']! * 1000;
      return isTokenExpired;
    } catch (error) {
      console.error('Error decoding token:', error);
      return true;
    }
  };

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
