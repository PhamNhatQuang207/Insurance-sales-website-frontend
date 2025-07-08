import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Product } from './product';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiURL = "http://localhost:5098/Products";

  constructor(private http: HttpClient) { }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiURL}/${slug}`)
      .pipe(
        catchError(this.handleError)
      );
  }
  private handleError(error: any): Observable<never> {
    console.error('An error occurred:', error);
    return throwError('Something bad happened; please try again later.');
  }
}
