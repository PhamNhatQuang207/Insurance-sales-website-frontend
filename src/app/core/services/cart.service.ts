import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import {
  Cart,
  CartCheckoutResponse,
  CartCreateDto,
  CartItem,
  CartItemDto,
} from '../models/cart.model';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly appConfig = inject(AppConfigService);

  getOrCreateCart(userId: number): Observable<Cart> {
    const payload: CartCreateDto = { UserId: userId };
    return this.http.post<Cart>(this.appConfig.buildUrl('/Cart/create'), payload);
  }

  getCart(userId: number): Observable<Cart> {
    return this.http.get<Cart>(this.appConfig.buildUrl(`/Cart/${userId}`));
  }

  addItemToCart(cartId: number, cartItemDto: CartItemDto): Observable<CartItem> {
    return this.http.post<CartItem>(this.appConfig.buildUrl(`/Cart/${cartId}/items`), cartItemDto);
  }

  updateCartItem(cartItemId: number, cartItemDto: CartItemDto): Observable<CartItem> {
    return this.http.put<CartItem>(
      this.appConfig.buildUrl(`/Cart/items/${cartItemId}`),
      cartItemDto,
    );
  }

  deleteCartItem(cartItemId: number): Observable<void> {
    return this.http.delete<void>(this.appConfig.buildUrl(`/Cart/items/${cartItemId}`));
  }

  checkoutCartItem(cartItemId: number): Observable<CartCheckoutResponse> {
    return this.http.post<CartCheckoutResponse>(
      this.appConfig.buildUrl(`/Cart/items/${cartItemId}/checkout`),
      {},
    );
  }
}
