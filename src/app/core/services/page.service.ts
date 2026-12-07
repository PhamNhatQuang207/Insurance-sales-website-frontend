import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { StaticPage } from '../models/page.model';

@Injectable({
  providedIn: 'root',
})
export class PageService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  getPageContent(pageName: string): Observable<StaticPage> {
    return this.http.get<StaticPage>(
      this.appConfig.buildUrl(`/Pages/${encodeURIComponent(pageName)}`),
    );
  }

  getAllPages(): Observable<StaticPage[]> {
    return this.http.get<StaticPage[]>(this.appConfig.buildUrl('/Pages'));
  }

  updatePage(pageName: string, pageData: StaticPage): Observable<StaticPage> {
    return this.http.post<StaticPage>(
      this.appConfig.buildUrl(`/Pages/${encodeURIComponent(pageName)}`),
      pageData,
    );
  }
}
