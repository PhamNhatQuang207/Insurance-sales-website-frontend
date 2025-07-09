import { Component,OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../product';
import { ProductService } from '../product.service';
@Component({
  selector: 'app-checkout',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  paymentMethod: string = 'transfer';
  agreedToTerms: boolean = false;
  customerInfo = {
    fullName: '',
    idNumber: '',
    email: '',
    phoneNumber: '',
    address: '',
    note: ''
  };
  receiverInfo = {
    fullName: '',
    address: '',
    phoneNumber: '',
    note: ''
  };
  products: Product[] = []; 
  selectedProductId: number | null = null; 
  selectedProduct: Product | null = null;

  productPrice: number = 0;
  vat: number = 0;
  totalAmount: number = 0;

  constructor(private productService: ProductService) { }
  ngOnInit(): void {
      this.productService.getProducts().subscribe({
          next: (data) => {
        this.products = data;
        if (this.products.length > 0) {
          this.selectedProductId = this.products[0].id;
          this.onProductSelect(); 
        }
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách sản phẩm cho trang thanh toán:', err);
      }
    });
  }
  onProductSelect(): void {
    if (this.selectedProductId) {
      this.selectedProduct = this.products.find(p => p.id === this.selectedProductId) || null;
      if (this.selectedProduct && typeof this.selectedProduct.price === 'number') {
        this.productPrice = this.selectedProduct.price;
        this.vat = this.productPrice * 0.1;
        this.totalAmount = this.productPrice + this.vat;
        console.log('Sản phẩm đã chọn:', this.selectedProduct);
        console.log('Giá sản phẩm:', this.productPrice);
      } else {
        this.productPrice = 0;
        this.vat = 0;
        this.totalAmount = 0;
      }
    } else {
      this.selectedProduct = null;
      this.productPrice = 0;
      this.vat = 0;
      this.totalAmount = 0;
    }
  }
  copyBuyerInfo(): void {
    this.receiverInfo.fullName = this.customerInfo.fullName;
    this.receiverInfo.address = this.customerInfo.address;
    this.receiverInfo.note = this.customerInfo.note;
    console.log('Thông tin người mua đã được sao chép.');
  }
  proceedToPayment(): void {
    // Logic thanh toán
  }
  addToCart(): void {
    // Logic thêm vào giỏ hàng
  }
}
