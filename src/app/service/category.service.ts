import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable } from 'rxjs';
import { CategoryHeader } from '../interface/category-header';
@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiURL: string;
  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Categories`;
  }
  getPersonalCategories(): Observable<CategoryHeader[]> {
    return this.http.get<CategoryHeader[]>(`${this.apiURL}/ca-nhan`);
  }

  getBusinessCategories(): Observable<CategoryHeader[]> {
    return this.http.get<CategoryHeader[]>(`${this.apiURL}/doanh-nghiep`);
  }
}
