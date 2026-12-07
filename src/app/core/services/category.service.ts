import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, retry, timeout } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { CategoryHeader } from '../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  getPersonalCategories(): Observable<CategoryHeader[]> {
    return this.fetchCategories('/Categories/ca-nhan');
  }

  getBusinessCategories(): Observable<CategoryHeader[]> {
    return this.fetchCategories('/Categories/doanh-nghiep');
  }

  private fetchCategories(endpoint: string): Observable<CategoryHeader[]> {
    return this.http.get<CategoryHeader[]>(this.appConfig.buildUrl(endpoint)).pipe(
      timeout(10000),
      retry(1),
      catchError((error) => {
        console.error(`Failed to load categories from ${endpoint}:`, error);
        return of([]);
      }),
    );
  }
}
