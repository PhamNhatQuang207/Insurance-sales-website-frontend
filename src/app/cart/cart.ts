import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Cart, CartItem } from '../interface/cart';
import { CartItemDto } from '../interface/cart-item-dto';
import { AuthService } from '../service/auth.service';
import { CartService } from '../service/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  
  public cart: Cart | null = null;
  public editingItemId: number | string | null = null;
  public editForm: any = {};
  public userDetail: any;
  public loading: boolean = false;
  public error: string = '';

  constructor() {}

  ngOnInit() {
    this.userDetail = this.authService.getUserDetail();
    if (this.userDetail && this.userDetail.id) {
      // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.loadCart();
      }, 0);
    } else {
      this.error = 'Không thể lấy thông tin người dùng';
      this.cdr.detectChanges();
    }
  }

  loadCart() {
    if (!this.userDetail || !this.userDetail.id) return;
    
    this.loading = true;
    this.error = '';
    
    // Convert user ID to number if it's a string
    const userId = typeof this.userDetail.id === 'string' ? 
      parseInt(this.userDetail.id) : this.userDetail.id;
    
    this.cartService.GetCart(userId).subscribe({
      next: (cart) => {
        this.cart = cart;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading cart:', error);
        this.error = 'Không thể tải giỏ hàng';
        this.loading = false;
        
        // If cart doesn't exist, try to create one
        if (error.message.includes('not found') || error.status === 404) {
          this.createCart();
        }
        this.cdr.detectChanges();
      }
    });
  }

  createCart() {
    if (!this.userDetail || !this.userDetail.id) return;
    
    const userId = typeof this.userDetail.id === 'string' ? 
      parseInt(this.userDetail.id) : this.userDetail.id;
      
    this.cartService.CreateCart(userId).subscribe({
      next: (cart) => {
        this.cart = cart;
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating cart:', error);
        this.error = 'Không thể tạo giỏ hàng';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getItemId(item: CartItem): number | string {
    return (item as any).cartItemId || (item as any).id;
  }

  editBuyerInfo(item: CartItem) {
    this.editingItemId = this.getItemId(item);
    this.editForm = {
      buyerName: item.buyerName,
      buyerEmail: item.buyerEmail,
      buyerPhone: item.buyerPhone,
      buyerAddress: item.buyerAddress || '',
      buyerNote: item.buyerNote || '',
      receiverName: item.receiverName,
      receiverAddress: item.receiverAddress,
      receiverNote: item.receiverNote || ''
    };
  }

  saveBuyerInfo() {
    if (!this.editingItemId) return;

    // Find the item being edited
    const editingItem = this.cart?.items.find(item => this.getItemId(item) === this.editingItemId);
    if (!editingItem) return;
    
    this.loading = true;
    
    // Create CartItemDto object
    const cartItemDto: CartItemDto = {
      cartId: editingItem.cartId,
      ProductId: editingItem.productId,
      ProductName: editingItem.productName,
      Price: editingItem.price,
      BuyerName: this.editForm.buyerName,
      BuyerId: editingItem.buyerId,
      BuyerEmail: this.editForm.buyerEmail,
      BuyerPhone: this.editForm.buyerPhone,
      BuyerAddress: this.editForm.buyerAddress || undefined,
      BuyerNote: this.editForm.buyerNote || undefined,
      ReceiverName: this.editForm.receiverName,
      ReceiverAddress: this.editForm.receiverAddress,
      ReceiverNote: this.editForm.receiverNote || undefined,
      AgreedToTerms: true,
    };

    // Get cartItemId from the backend response (assuming it exists)
    const cartItemId = this.editingItemId;
    
    this.cartService.UpdateCartItem(cartItemId as number, cartItemDto).subscribe({
      next: (updatedItem) => {
        // Update the item in the cart
        if (this.cart && editingItem) {
          const index = this.cart.items.findIndex(item => 
            this.getItemId(item) === cartItemId
          );
          if (index !== -1) {
            // Update the cart item with new data
            this.cart.items[index] = {
              ...this.cart.items[index],
              buyerName: cartItemDto.BuyerName,
              buyerEmail: cartItemDto.BuyerEmail,
              buyerPhone: cartItemDto.BuyerPhone,
              buyerAddress: cartItemDto.BuyerAddress,
              buyerNote: cartItemDto.BuyerNote,
              receiverName: cartItemDto.ReceiverName,
              receiverAddress: cartItemDto.ReceiverAddress,
              receiverNote: cartItemDto.ReceiverNote
            };
          }
        }
        
        this.cancelEdit();
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Cart item updated successfully');
      },
      error: (error) => {
        console.error('Error updating cart item:', error);
        this.error = 'Không thể cập nhật thông tin';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelEdit() {
    this.editingItemId = null;
    this.editForm = {};
  }

  removeItem(item: CartItem) {
    if (!confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?')) {
      return;
    }
    
    this.loading = true;
    
    // Get cartItemId from the backend response
    const cartItemId = this.getItemId(item);
    
    this.cartService.DeleteCartItem(cartItemId as number).subscribe({
      next: () => {
        // Remove item from local cart
        if (this.cart) {
          this.cart.items = this.cart.items.filter(cartItem => 
            this.getItemId(cartItem) !== cartItemId
          );
        }
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Item removed from cart successfully');
      },
      error: (error) => {
        console.error('Error removing cart item:', error);
        this.error = 'Không thể xóa sản phẩm';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  checkoutItem(item: CartItem) {
    this.loading = true;
    
    // Get cartItemId from the backend response
    const cartItemId = this.getItemId(item);
    
    this.cartService.CheckoutCartItem(cartItemId as number).subscribe({
      next: (response) => {
        // Remove item from local cart after successful checkout
        if (this.cart) {
          this.cart.items = this.cart.items.filter(cartItem => 
            this.getItemId(cartItem) !== cartItemId
          );
        }
        
        this.loading = false;
        this.cdr.detectChanges();
        alert('Thanh toán thành công!');
        
        // Navigate to success page or order details
        this.router.navigate(['/page/ve-bic'], { 
          state: { 
            order: response.Order,
            checkoutType: 'single-item'
          }
        });
      },
      error: (error) => {
        console.error('Error checking out cart item:', error);
        this.error = 'Không thể thanh toán';
        this.loading = false;
        this.cdr.detectChanges();
        alert('Có lỗi xảy ra khi thanh toán. Vui lòng thử lại.');
      }
    });
  }

  getTotalPrice(): number {
    if (!this.cart) return 0;
    return this.cart.items.reduce((total, item) => total + item.price, 0);
  }

  getTotalItems(): number {
    if (!this.cart) return 0;
    return this.cart.items.length;
  }

  continueShopping() {
    this.router.navigate(['/']);
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isFormValid(): boolean {
    return this.editForm.buyerName &&
           this.editForm.buyerEmail &&
           this.isValidEmail(this.editForm.buyerEmail) &&
           this.editForm.buyerPhone &&
           this.editForm.receiverName &&
           this.editForm.receiverAddress;
  }
}
