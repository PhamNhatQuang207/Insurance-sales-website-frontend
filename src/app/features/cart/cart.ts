import { CommonModule, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { catchError, filter, finalize, switchMap, throwError } from 'rxjs';
import { Cart, CartItem, CartItemDto } from '../../core/models/cart.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { NotificationService } from '../../core/services/notification.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { isValidEmail } from '../../core/utils/validators.util';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';

interface CartEditForm {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress: string;
  buyerNote: string;
  receiverName: string;
  receiverAddress: string;
  receiverNote: string;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly notifications = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  readonly cart = signal<Cart | null>(null);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly editingItemId = signal<number | null>(null);

  editForm: CartEditForm = this.createEmptyEditForm();

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('Không thể lấy thông tin người dùng.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.cartService
      .getCart(user.id)
      .pipe(
        catchError((err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 404) {
            return this.cartService.getOrCreateCart(user.id);
          }
          return throwError(() => err);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (loadedCart) => {
          this.cart.set(loadedCart);
        },
        error: (err) => {
          this.error.set(extractErrorMessage(err, 'Không thể tải giỏ hàng.'));
        },
      });
  }

  editBuyerInfo(item: CartItem): void {
    this.editingItemId.set(item.cartItemId);
    this.editForm = {
      buyerName: item.buyerName,
      buyerEmail: item.buyerEmail,
      buyerPhone: item.buyerPhone,
      buyerAddress: item.buyerAddress || '',
      buyerNote: item.buyerNote || '',
      receiverName: item.receiverName,
      receiverAddress: item.receiverAddress,
      receiverNote: item.receiverNote || '',
    };
  }

  saveBuyerInfo(): void {
    const targetId = this.editingItemId();
    const currentCart = this.cart();
    if (!targetId || !currentCart || this.submitting()) {
      return;
    }

    const editingItem = currentCart.items.find((item) => item.cartItemId === targetId);
    if (!editingItem) {
      return;
    }

    const payload: CartItemDto = {
      cartId: editingItem.cartId,
      ProductId: editingItem.productId,
      ProductName: editingItem.productName,
      Price: editingItem.price,
      BuyerName: this.editForm.buyerName.trim(),
      BuyerId: editingItem.buyerId,
      BuyerEmail: this.editForm.buyerEmail.trim(),
      BuyerPhone: this.editForm.buyerPhone.trim(),
      BuyerAddress: this.editForm.buyerAddress.trim() || undefined,
      BuyerNote: this.editForm.buyerNote.trim() || undefined,
      ReceiverName: this.editForm.receiverName.trim(),
      ReceiverAddress: this.editForm.receiverAddress.trim(),
      ReceiverNote: this.editForm.receiverNote.trim() || undefined,
      AgreedToTerms: true,
    };

    this.submitting.set(true);
    this.cartService
      .updateCartItem(targetId, payload)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (updatedItem) => {
          this.cart.update((cartValue) => {
            if (!cartValue) {
              return cartValue;
            }
            return {
              ...cartValue,
              items: cartValue.items.map((item) =>
                item.cartItemId === targetId ? updatedItem : item,
              ),
            };
          });
          this.cancelEdit();
          this.notifications.success('Cập nhật thông tin sản phẩm thành công!');
        },
        error: (err) => {
          this.notifications.error(
            extractErrorMessage(err, 'Không thể cập nhật thông tin sản phẩm.'),
          );
        },
      });
  }

  cancelEdit(): void {
    this.editingItemId.set(null);
    this.editForm = this.createEmptyEditForm();
  }

  removeItem(item: CartItem): void {
    if (this.submitting()) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Xác nhận xóa sản phẩm',
        message: `Bạn có chắc chắn muốn xóa "${item.productName}" khỏi giỏ hàng?`,
        confirmText: 'Xóa',
        cancelText: 'Hủy',
      },
    });

    dialogRef
      .afterClosed()
      .pipe(
        filter((confirmed): confirmed is boolean => confirmed === true),
        switchMap(() => {
          this.submitting.set(true);
          return this.cartService
            .deleteCartItem(item.cartItemId)
            .pipe(finalize(() => this.submitting.set(false)));
        }),
      )
      .subscribe({
        next: () => {
          this.cart.update((cartValue) => {
            if (!cartValue) {
              return cartValue;
            }
            return {
              ...cartValue,
              items: cartValue.items.filter(
                (cartItem) => cartItem.cartItemId !== item.cartItemId,
              ),
            };
          });
          this.notifications.success('Đã xóa sản phẩm khỏi giỏ hàng.');
        },
        error: (err) => {
          this.notifications.error(extractErrorMessage(err, 'Không thể xóa sản phẩm.'));
        },
      });
  }

  checkoutItem(item: CartItem): void {
    if (this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.cartService
      .checkoutCartItem(item.cartItemId)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.cart.update((cartValue) => {
            if (!cartValue) {
              return cartValue;
            }
            return {
              ...cartValue,
              items: cartValue.items.filter(
                (cartItem) => cartItem.cartItemId !== item.cartItemId,
              ),
            };
          });
          this.notifications.success('Thanh toán thành công!');
          this.router.navigate(['/page/ve-bic'], {
            state: {
              order: response.order,
              checkoutType: 'single-item',
            },
          });
        },
        error: (err) => {
          this.notifications.error(
            extractErrorMessage(err, 'Có lỗi xảy ra khi thanh toán. Vui lòng thử lại.'),
          );
        },
      });
  }

  continueShopping(): void {
    this.router.navigate(['/']);
  }

  isFormValid(): boolean {
    return Boolean(
      this.editForm.buyerName.trim() &&
        this.editForm.buyerEmail.trim() &&
        isValidEmail(this.editForm.buyerEmail) &&
        this.editForm.buyerPhone.trim() &&
        this.editForm.receiverName.trim() &&
        this.editForm.receiverAddress.trim(),
    );
  }

  private createEmptyEditForm(): CartEditForm {
    return {
      buyerName: '',
      buyerEmail: '',
      buyerPhone: '',
      buyerAddress: '',
      buyerNote: '',
      receiverName: '',
      receiverAddress: '',
      receiverNote: '',
    };
  }
}
