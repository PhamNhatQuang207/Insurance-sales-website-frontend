import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Cart, CartItem } from '../interface/cart';
import { AuthService } from '../service/auth.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  public cart: Cart | null = null;
  public editingItem: CartItem | null = null;
  public editForm: any = {};
  public userDetail: any;

  constructor() {}

  ngOnInit() {
    this.userDetail = this.authService.getUserDetail();
    this.loadCart();
  }

  loadCart() {
    // Sample data for testing - replace with actual service call later
    this.cart = {
      id: 'cart-1',
      userId: this.userDetail?.id || 'user-1',
      items: [
        {
          id: 'item-1',
          cartId: 'cart-1',
          productId: 1,
          productName: 'Sản phẩm A',
          price: 250000,
          buyerName: this.userDetail?.fullname || 'Nguyễn Văn A',
          buyerId: this.userDetail?.id || 'user-1',
          buyerEmail: this.userDetail?.email || 'user@example.com',
          buyerPhone: '0123456789',
          buyerAddress: '123 Đường ABC, Quận 1, TP.HCM',
          buyerNote: 'Ghi chú của người mua',
          receiverName: 'Nguyễn Thị B',
          receiverAddress: '456 Đường XYZ, Quận 2, TP.HCM',
          receiverNote: 'Gọi trước khi giao',
          agreedToTerms: true
        },
        {
          id: 'item-2',
          cartId: 'cart-1',
          productId: 2,
          productName: 'Sản phẩm B',
          price: 150000,
          buyerName: this.userDetail?.fullname || 'Nguyễn Văn A',
          buyerId: this.userDetail?.id || 'user-1',
          buyerEmail: this.userDetail?.email || 'user@example.com',
          buyerPhone: '0123456789',
          buyerAddress: '123 Đường ABC, Quận 1, TP.HCM',
          buyerNote: '',
          receiverName: 'Trần Văn C',
          receiverAddress: '789 Đường DEF, Quận 3, TP.HCM',
          receiverNote: '',
          agreedToTerms: true
        }
      ],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date()
    };
  }

  editBuyerInfo(item: CartItem) {
    this.editingItem = item;
    this.editForm = {
      buyerName: item.buyerName,
      buyerEmail: item.buyerEmail,
      buyerPhone: item.buyerPhone,
      buyerAddress: item.buyerAddress || '',
      buyerNote: item.buyerNote || ''
    };
  }

  saveBuyerInfo() {
    if (this.editingItem) {
      this.editingItem.buyerName = this.editForm.buyerName;
      this.editingItem.buyerEmail = this.editForm.buyerEmail;
      this.editingItem.buyerPhone = this.editForm.buyerPhone;
      this.editingItem.buyerAddress = this.editForm.buyerAddress;
      this.editingItem.buyerNote = this.editForm.buyerNote;
      
      // Update cart timestamp
      if (this.cart) {
        this.cart.updatedAt = new Date();
      }
      
      this.cancelEdit();
      
      // Here you would typically call a service to update the cart
      console.log('Updated cart item:', this.editingItem);
    }
  }

  cancelEdit() {
    this.editingItem = null;
    this.editForm = {};
  }

  removeItem(itemId: string) {
    if (this.cart && confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?')) {
      this.cart.items = this.cart.items.filter(item => item.id !== itemId);
      this.cart.updatedAt = new Date();
      
      // Here you would typically call a service to update the cart
      console.log('Removed item from cart:', itemId);
    }
  }

  checkoutItem(item: CartItem) {
    console.log('Proceeding to checkout with item:', item);
    alert("Thanh toán thành công!");
    this.router.navigate(['/page/ve-bic'], { 
      state: { 
        cartItem: item,
        checkoutType: 'single-item'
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
           this.editForm.buyerPhone;
  }
}
