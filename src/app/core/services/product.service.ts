import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.appConfig.buildUrl('/Products'));
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(
      this.appConfig.buildUrl(`/Products/${encodeURIComponent(slug)}`),
    );
  }
}
