import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Product } from '../interface/product';
import { ProductService } from '../service/product.service';
import { OrderService } from '../service/order.service';
import { CartService } from '../service/cart.service';
import { AuthService } from '../service/auth.service';
import { OrderCreateDto } from '../interface/order-create-dto';
import { CartItemDto } from '../interface/cart-item-dto';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-checkout',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit, OnDestroy {
  paymentMethod: string = 'transfer';
  agreedToTerms: boolean = false;
  isAuthenticated: boolean = false;
  private cdr = inject(ChangeDetectorRef);
  private authSubscription: Subscription | undefined;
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
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
  ) { }
  ngOnInit(): void {
    // Check if user is authenticated
    this.isAuthenticated = this.authService.isAuthenticated();
    
    // Subscribe to authentication state changes
    this.authSubscription = this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      this.isAuthenticated = isAuthenticated;
      this.cdr.markForCheck();
    });
    
    // Load products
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
      price: this.totalAmount, // Send total amount including VAT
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
    // Check authentication first
    if (!this.isAuthenticated) {
      alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      this.router.navigate(['/auth']);
      return;
    }
    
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

    // Get current user details
    const userDetail = this.authService.getUserDetail();
    console.log('User detail:', userDetail);
    
    if (!userDetail || !userDetail.id) {
      alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      // Check if login route exists before navigating
      try {
        this.router.navigate(['/auth']);
      } catch (e) {
        console.warn('Login route not found, staying on current page');
      }
      return;
    }

    const userId = parseInt(userDetail.id);
    console.log('User ID:', userId);
    
    if (isNaN(userId)) {
      alert('Lỗi: ID người dùng không hợp lệ.');
      return;
    }

    // Create cart item DTO
    const cartItemDto: CartItemDto = {
      cartId: 0, // Will be set after getting/creating cart
      ProductId: this.selectedProduct.id,
      ProductName: this.selectedProduct.title || '',
      Price: this.totalAmount, // Send total amount including VAT
      BuyerName: this.customerInfo.fullName,
      BuyerId: this.customerInfo.idNumber,
      BuyerEmail: this.customerInfo.email,
      BuyerPhone: this.customerInfo.phoneNumber,
      BuyerAddress: this.customerInfo.address,
      BuyerNote: this.customerInfo.note,
      ReceiverName: this.receiverInfo.fullName,
      ReceiverAddress: this.receiverInfo.address,
      ReceiverNote: this.receiverInfo.note,
      AgreedToTerms: this.agreedToTerms
    };

    

    // First, get or create cart for the user
    this.cartService.GetOrCreateCart(userId).subscribe({
      next: (cart) => {
        
        // Set the cart ID in the DTO (convert to number if needed)
        let cartId: number;
        
        // Use type assertion to handle dynamic properties
        const cartResponse = cart as any;
        
        // Check for cartId property first (as seen in the console output)
        if (cartResponse.cartId !== undefined) {
          cartId = typeof cartResponse.cartId === 'string' ? parseInt(cartResponse.cartId, 10) : cartResponse.cartId;
        } 
        // Fall back to cart.id if cartId is not found
        else if (cartResponse.id !== undefined) {
          cartId = typeof cartResponse.id === 'string' ? parseInt(cartResponse.id, 10) : cartResponse.id;
        }
        // Check for cart.cart property (nested object)
        else if (cartResponse.cart && cartResponse.cart.cartId !== undefined) {
          cartId = typeof cartResponse.cart.cartId === 'string' ? parseInt(cartResponse.cart.cartId, 10) : cartResponse.cart.cartId;
        }
        else {
          console.error('Unable to find cart ID in response:', cart);
          alert('Lỗi: Không thể xác định ID giỏ hàng.');
          return;
        }
        
        if (isNaN(cartId)) {
          console.error('Invalid cart ID:', cartId);
          alert('Lỗi: ID giỏ hàng không hợp lệ.');
          return;
        }
        
        // Make sure the cart ID is set correctly as a number
        cartId = Number(cartId);
        cartItemDto.cartId = cartId;
        
        // Add item to cart
        this.cartService.AddItemToCart(cartId, cartItemDto).subscribe({
          next: (addedItem) => {
            alert('Sản phẩm đã được thêm vào giỏ hàng thành công!');
            this.router.navigate(['/cart']);

          },
          error: (error) => {
            console.error('Error adding item to cart:', error);
            if (error.error && error.error.errors) {
              let errorMessages = 'Lỗi khi thêm sản phẩm vào giỏ hàng:\n';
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
              alert('Đã xảy ra lỗi khi thêm sản phẩm vào giỏ hàng. Vui lòng thử lại sau.');
            }
          }
        });
      },
      error: (error) => {
        console.error('Error getting/creating cart:', error);
        alert('Đã xảy ra lỗi khi tạo giỏ hàng. Vui lòng thử lại sau.');
      }
    });
  }

  ngOnDestroy(): void {
    // Clean up subscriptions
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }
}
