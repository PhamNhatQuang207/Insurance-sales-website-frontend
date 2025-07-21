import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, map } from 'rxjs';
import { AppConfigService } from './app-config.service';
import { Cart, CartItem } from '../interface/cart';
import { CartCreateDto } from '../interface/cart-create-dto';
import { CartItemDto } from '../interface/cart-item-dto';
@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiURL: string;
  constructor(private http: HttpClient, private appConfigService: AppConfigService) {
    this.apiURL = `${this.appConfigService.config.apiUrl}/Cart`;
  }
  CreateCart(userId: number): Observable<Cart> {
    const cartCreateDto: CartCreateDto = { UserId: userId };
    return this.http.post<any>(`${this.apiURL}/create`, cartCreateDto).pipe(
      map(response => {
        // Handle both scenarios: existing cart or newly created cart
        if (response.Cart) {
          // Existing cart case
          return response.Cart;
        }
        // Newly created cart case
        return response;
      }),
      catchError((error) => {
        console.error('Error creating cart:', error);
        return throwError(() => new Error('Failed to create cart'));
      })
    );
  }

  // Helper method to get or create cart (matches your backend workflow)
  GetOrCreateCart(userId: number): Observable<Cart> {
    return this.CreateCart(userId);
  }
  
  GetCart(userId: number): Observable<Cart> {
    return this.http.get<Cart>(`${this.apiURL}/${userId}`).pipe(
      catchError((error) => {
        console.error('Error fetching cart:', error);
        return throwError(() => new Error('Failed to fetch cart'));
      })
    );
  }
  AddItemToCart(cartId: number, cartItemDto: CartItemDto): Observable<CartItemDto> {
    return this.http.post<CartItemDto>(`${this.apiURL}/${cartId}/items`, cartItemDto).pipe(
      catchError((error) => {
        console.error('Error adding item to cart:', error);
        return throwError(() => new Error('Failed to add item to cart'));
      })
    );
  }
  UpdateCartItem(cartItemId: number, cartItemDto: CartItemDto): Observable<CartItemDto> {
    return this.http.put<CartItemDto>(`${this.apiURL}/items/${cartItemId}`, cartItemDto).pipe(
      catchError((error) => {
        console.error('Error updating cart item:', error);
        return throwError(() => new Error('Failed to update cart item'));
      })
    );
  }
  DeleteCartItem(cartItemId: number): Observable<any> {
    return this.http.delete(`${this.apiURL}/items/${cartItemId}`).pipe(
      catchError((error) => {
        console.error('Error deleting cart item:', error);
        return throwError(() => new Error('Failed to delete cart item'));
      })
    );
  }
  CheckoutCartItem(cartItemId: number): Observable<any> {
    return this.http.post(`${this.apiURL}/items/${cartItemId}/checkout`, {}).pipe(
      catchError((error) => {
        console.error('Error checking out cart item:', error);
        return throwError(() => new Error('Failed to checkout cart item'));
      })
    );
  }
}
