import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from './app-config.service';
import { Observable } from 'rxjs';
import { OrderCreateDto } from '../interface/order-create-dto'; 
@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiURL: string;

  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Orders`;
  }
  createOrder(orderData: OrderCreateDto): Observable<any> {
    return this.http.post<any>(this.apiURL, orderData);
  }
}
