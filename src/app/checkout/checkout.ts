import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Product } from '../product';
import { ProductService } from '../product.service';
import { OrderService } from '../order.service';
import { OrderCreateDto } from '../order-create-dto';
import { Router } from '@angular/router';
@Component({
  selector: 'app-checkout',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  paymentMethod: string = 'transfer';
  agreedToTerms: boolean = false;
  private cdr = inject(ChangeDetectorRef);
  @ViewChild('checkoutForm') checkoutForm!: NgForm;
  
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

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private router: Router,
  ) { }
  ngOnInit(): void {
      this.productService.getProducts().subscribe({
          next: (data) => {
        this.products = data;
        if (this.products.length > 0) {
          this.selectedProductId = this.products[0].id;
          this.onProductSelect(); 
          this.cdr.markForCheck();
          this.cdr.detectChanges(); 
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
    if (this.checkoutForm) {
      this.checkoutForm.form.markAllAsTouched();
    }

    if (!this.selectedProductId || !this.selectedProduct) {
        alert('Vui lòng chọn một sản phẩm bảo hiểm và đảm bảo thông tin sản phẩm đã được tải.');
        return;
    }
    if (this.checkoutForm && this.checkoutForm.invalid) {
        alert('Vui lòng điền đầy đủ thông tin bắt buộc.');
        return;
    }

    const orderPayload: OrderCreateDto = {
      productId: this.selectedProduct.id,
      productName: this.selectedProduct.title || '',
      price: this.selectedProduct.price || 0,
      buyerName: this.customerInfo.fullName,
      buyerId: this.customerInfo.idNumber,
      buyerEmail: this.customerInfo.email,
      buyerPhone: this.customerInfo.phoneNumber,
      buyerAddress: this.customerInfo.address,
      buyerNote: this.customerInfo.note,
      receiverName: this.receiverInfo.fullName,
      receiverAddress: this.receiverInfo.address,
      receiverNote: this.receiverInfo.note,
      agreedToTerms: this.agreedToTerms,
    };

    console.log('Dữ liệu gửi đi:', orderPayload);

    this.orderService.createOrder(orderPayload).subscribe({
      next: (createdOrder) => {
        console.log('Đơn hàng đã được tạo thành công:', createdOrder);
        alert('Đơn hàng của bạn đã được tạo thành công!');
        this.router.navigate(['']);
      },
      error: (error) => {
        console.error('Lỗi khi tạo đơn hàng:', error);
        if (error.error && error.error.errors) {
          let errorMessages = 'Vui lòng kiểm tra lại thông tin:\n';
          for (const key in error.error.errors) {
            if (error.error.errors.hasOwnProperty(key)) {
              error.error.errors[key].forEach((msg: string) => {
                errorMessages += `- ${msg}\n`;
              });
            }
          }
          alert(errorMessages);
        } else if (error.error) {
          alert(`Lỗi: ${error.error}`);
        } else {
          alert('Đã xảy ra lỗi khi tạo đơn hàng. Vui lòng thử lại sau.');
        }
      }
    });
  }
  addToCart(): void {
    // Mark all fields as touched to trigger validation
    if (this.checkoutForm) {
      this.checkoutForm.form.markAllAsTouched();
    }
    
    if (!this.selectedProductId || !this.selectedProduct) {
      alert('Vui lòng chọn một sản phẩm bảo hiểm trước khi thêm vào giỏ hàng.');
      return;
    }
    
    if (this.checkoutForm && this.checkoutForm.invalid) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc.');
      return;
    }
    alert('Sản phẩm đã được thêm vào giỏ hàng!');
  }
}
