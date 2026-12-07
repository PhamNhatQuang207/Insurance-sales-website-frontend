import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { UserInfoUpdate } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  updateUserInfo(userId: number, userInfo: UserInfoUpdate): Observable<void> {
    return this.http.post<void>(this.appConfig.buildUrl(`/User/change-info/${userId}`), userInfo);
  }
}
