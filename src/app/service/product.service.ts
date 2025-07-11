import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Product } from '../interface/product';
import { AppConfigService } from './app-config.service';
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiURL: string;

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Products`;
  }

  getProductBySlug(slug: string): Observable<Product> {
    console.log('Fetching product with slug:', slug);
    console.log('API URL:', `${this.apiURL}/${slug}`);
    
    return this.http.get<Product>(`${this.apiURL}/${slug}`)
      .pipe(
        catchError(this.handleError)
      );
  }
  getProducts(): Observable<Product[]> {
    const url = this.apiURL; 
    return this.http.get<Product[]>(url).pipe(
      catchError(this.handleError)
    );
  }
  private handleError(error: any): Observable<never> {
    console.error('API Error occurred:', error);
    console.error('Error status:', error.status);
    console.error('Error message:', error.message);
    
    let errorMessage = 'Something bad happened; please try again later.';
    
    if (error.status === 0) {
      errorMessage = 'Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 404) {
      errorMessage = 'Product not found.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
