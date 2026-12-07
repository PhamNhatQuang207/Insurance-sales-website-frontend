import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { OrderCreateDto, OrderResponse } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  createOrder(orderData: OrderCreateDto): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.appConfig.buildUrl('/Orders'), orderData);
  }
}
