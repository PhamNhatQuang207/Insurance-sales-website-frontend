import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable } from 'rxjs';
import { UserCreateDto } from '../interface/user-create-dto';
import { UserLoginDto } from '../interface/user-login-dto';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiURL: string;

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Auth`;
  }
  register(User: UserCreateDto): Observable<any> {
    return this.http.post<any>(`${this.apiURL}/register`, User);
  }
  login(User: UserLoginDto): Observable<any> {
    return this.http.post<any>(`${this.apiURL}/login`, User);
  }
}
