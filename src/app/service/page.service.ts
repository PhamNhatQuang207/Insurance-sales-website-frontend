import { Injectable } from '@angular/core';
import { StaticPage } from '../interface/static-page';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from './app-config.service';
@Injectable({
  providedIn: 'root'
})
export class PageService {
  private apiURL: string;
  pages: StaticPage[] = [];
  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Pages`;
  }
  getPageContent(pageName: string): Observable<StaticPage> {
    return this.http.get<StaticPage>(`${this.apiURL}/${pageName}`);
  }
  getAllPages(): Observable<StaticPage[]> {
    return this.http.get<StaticPage[]>(this.apiURL);
  }

  updatePage(pageName: string, pageData: StaticPage): Observable<StaticPage> {
    return this.http.put<StaticPage>(`${this.apiURL}/${pageName}`, pageData);
  }

  createPage(pageData: StaticPage): Observable<StaticPage> {
    return this.http.post<StaticPage>(this.apiURL, pageData);
  }

  deletePage(pageName: string): Observable<void> {
    return this.http.delete<void>(`${this.apiURL}/${pageName}`);
  }
}
