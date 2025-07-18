import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable, catchError, retry, timeout, throwError } from 'rxjs';
import { CategoryHeader } from '../interface/category-header';
@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiURL: string;
  
  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Categories`;
  }
  
  /**
   * Get personal categories with improved error handling
   */
  getPersonalCategories(): Observable<CategoryHeader[]> {
    const url = `${this.apiURL}/ca-nhan`;
    
    return this.http.get<CategoryHeader[]>(url, {
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    }).pipe(
        timeout(10000), 
        retry(2), 
        catchError(this.handleError('getPersonalCategories'))
      );
  }

  /**
   * Get business categories with improved error handling
   */
  getBusinessCategories(): Observable<CategoryHeader[]> {
    const url = `${this.apiURL}/doanh-nghiep`;
    
    return this.http.get<CategoryHeader[]>(url, {
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    }).pipe(
        timeout(10000), // 10 second timeout
        retry(2), // Retry automatically twice
        catchError(this.handleError('getBusinessCategories'))
      );
  }
  
  /**
   * Error handler for category service
   */
  private handleError(operation: string) {
    return (error: HttpErrorResponse): Observable<CategoryHeader[]> => {
      console.error(`${operation} failed:`, error.message);
      
      // Log additional details for troubleshooting
      if (error.error instanceof ErrorEvent) {
        console.error(`Client-side error: ${error.error.message}`);
      } else {
        console.error(`Server error code: ${error.status}, body: ${JSON.stringify(error.error)}`);
      }
      
      // Return empty array to prevent UI errors
      return new Observable<CategoryHeader[]>(observer => {
        observer.next([]);
        observer.complete();
      });
    };
  }
}
