import { CommonModule, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { CartItemDto } from '../../core/models/cart.model';
import { OrderCreateDto } from '../../core/models/order.model';
import { Product } from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { NotificationService } from '../../core/services/notification.service';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly cartService = inject(CartService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly authService = inject(AuthService);

  @ViewChild('checkoutForm') checkoutForm!: NgForm;

  paymentMethod = 'transfer';
  agreedToTerms = false;

  customerInfo = {
    fullName: '',
    idNumber: '',
    email: '',
    phoneNumber: '',
    address: '',
    note: '',
  };

  receiverInfo = {
    fullName: '',
    address: '',
    phoneNumber: '',
    note: '',
  };

  readonly products = signal<Product[]>([]);
  readonly selectedProductId = signal<number | null>(null);
  readonly isLoadingProducts = signal(true);
  readonly isSubmitting = signal(false);

  readonly selectedProduct = computed(
    () => this.products().find((p) => p.id === this.selectedProductId()) ?? null,
  );
  readonly productPrice = computed(() => {
    const price = this.selectedProduct()?.price;
    return typeof price === 'number' && Number.isFinite(price) ? price : 0;
  });
  readonly vat = computed(() => this.productPrice() * 0.1);
  readonly totalAmount = computed(() => this.productPrice() + this.vat());

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.customerInfo.fullName = user.fullname || '';
      this.customerInfo.email = user.email || '';
    }

    const requestedProductId = Number(this.route.snapshot.queryParamMap.get('productId'));

    this.productService
      .getProducts()
      .pipe(
        finalize(() => this.isLoadingProducts.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => {
          this.products.set(data);
          if (data.length > 0) {
            const matched = Number.isFinite(requestedProductId)
              ? data.find((p) => p.id === requestedProductId)
              : undefined;
            this.selectedProductId.set(matched ? matched.id : data[0].id);
          }
        },
        error: (error) => {
          this.notifications.error(
            extractErrorMessage(error, 'Không thể tải danh sách sản phẩm thanh toán.'),
          );
        },
      });
  }

  copyBuyerInfo(): void {
    this.receiverInfo.fullName = this.customerInfo.fullName;
    this.receiverInfo.address = this.customerInfo.address;
    this.receiverInfo.note = this.customerInfo.note;
    this.notifications.info('Đã sao chép thông tin từ người mua.');
  }

  proceedToPayment(): void {
    if (this.isSubmitting() || !this.validateBeforeSubmit()) {
      return;
    }

    const product = this.selectedProduct()!;
    const orderPayload: OrderCreateDto = {
      productId: product.id,
      productName: product.title || '',
      price: this.totalAmount(),
      buyerName: this.customerInfo.fullName.trim(),
      buyerId: this.customerInfo.idNumber.trim(),
      buyerEmail: this.customerInfo.email.trim(),
      buyerPhone: this.customerInfo.phoneNumber.trim(),
      buyerAddress: this.customerInfo.address.trim() || undefined,
      buyerNote: this.customerInfo.note.trim() || undefined,
      receiverName: this.receiverInfo.fullName.trim(),
      receiverAddress: this.receiverInfo.address.trim(),
      receiverNote: this.receiverInfo.note.trim() || undefined,
      agreedToTerms: this.agreedToTerms,
    };

    this.isSubmitting.set(true);
    this.orderService
      .createOrder(orderPayload)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notifications.success('Đơn hàng của bạn đã được tạo thành công!');
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.notifications.error(
            extractErrorMessage(error, 'Đã xảy ra lỗi khi tạo đơn hàng. Vui lòng thử lại sau.'),
          );
        },
      });
  }

  addToCart(): void {
    const user = this.authService.currentUser();
    if (!this.authService.isAuthenticated() || !user) {
      this.notifications.warning('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      this.authService.openAuthModal();
      return;
    }

    if (this.isSubmitting() || !this.validateBeforeSubmit()) {
      return;
    }

    const product = this.selectedProduct()!;
    const baseItemDto: CartItemDto = {
      cartId: 0,
      ProductId: product.id,
      ProductName: product.title || '',
      Price: this.totalAmount(),
      BuyerName: this.customerInfo.fullName.trim(),
      BuyerId: this.customerInfo.idNumber.trim(),
      BuyerEmail: this.customerInfo.email.trim(),
      BuyerPhone: this.customerInfo.phoneNumber.trim(),
      BuyerAddress: this.customerInfo.address.trim() || undefined,
      BuyerNote: this.customerInfo.note.trim() || undefined,
      ReceiverName: this.receiverInfo.fullName.trim(),
      ReceiverAddress: this.receiverInfo.address.trim(),
      ReceiverNote: this.receiverInfo.note.trim() || undefined,
      AgreedToTerms: this.agreedToTerms,
    };

    this.isSubmitting.set(true);
    this.cartService
      .getOrCreateCart(user.id)
      .pipe(
        switchMap((cart) => {
          const itemPayload: CartItemDto = {
            ...baseItemDto,
            cartId: cart.cartId,
          };
          return this.cartService.addItemToCart(cart.cartId, itemPayload);
        }),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: () => {
          this.notifications.success('Sản phẩm đã được thêm vào giỏ hàng!');
          this.router.navigate(['/cart']);
        },
        error: (error) => {
          this.notifications.error(
            extractErrorMessage(error, 'Đã xảy ra lỗi khi thêm sản phẩm vào giỏ hàng.'),
          );
        },
      });
  }

  private validateBeforeSubmit(): boolean {
    if (this.checkoutForm) {
      this.checkoutForm.form.markAllAsTouched();
    }

    if (!this.selectedProduct()) {
      this.notifications.warning('Vui lòng chọn một sản phẩm bảo hiểm.');
      return false;
    }

    if (this.checkoutForm?.invalid) {
      this.notifications.warning('Vui lòng điền đầy đủ và chính xác thông tin bắt buộc.');
      return false;
    }

    return true;
  }
}
