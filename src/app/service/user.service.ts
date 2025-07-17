import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AppConfigService } from './app-config.service';
import { UserInfoUpdate } from '../interface/user-info-update';
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiURL: string;

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/User/change-info`;
  }
  UpdateUserInfo(userId: string, userInfo: UserInfoUpdate): Observable<any> {
    return this.http.post(`${this.apiURL}/${userId}`, userInfo).pipe(
      catchError((error) => {
        console.error('Error updating user info:', error);
        return throwError(() => error);
      })
    );
  }
}
