import { CommonModule, NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthenticatedUser } from '../../core/models/auth.model';
import { UserInfoUpdate } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { UserService } from '../../core/services/user.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { isStrongPassword, isValidEmail } from '../../core/utils/validators.util';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, NgClass, FormsModule],
  templateUrl: './account.html',
  styleUrl: './account.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  readonly authService = inject(AuthService);

  private originalUser: AuthenticatedUser | null = null;

  readonly passwordError = signal('');
  readonly isSubmitting = signal(false);

  updateForm = {
    fullname: '',
    email: '',
    username: '',
    newPassword: '',
    confirmPassword: '',
  };

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.originalUser = { ...user };
      this.updateForm.fullname = user.fullname || '';
      this.updateForm.email = user.email || '';
      this.updateForm.username = user.username || '';
    }
  }

  validatePassword(): void {
    if (!this.updateForm.newPassword) {
      this.passwordError.set('');
      return;
    }

    if (!isStrongPassword(this.updateForm.newPassword)) {
      this.passwordError.set(
        'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt',
      );
      return;
    }

    this.passwordError.set('');
  }

  isFormValid(): boolean {
    if (!this.updateForm.fullname.trim() || !this.updateForm.email.trim()) {
      return false;
    }

    if (!isValidEmail(this.updateForm.email)) {
      return false;
    }

    if (this.updateForm.newPassword) {
      if (!isStrongPassword(this.updateForm.newPassword) || !this.isPasswordMatch()) {
        return false;
      }
    }

    if (this.originalUser) {
      const hasChanges =
        this.updateForm.fullname.trim() !== this.originalUser.fullname ||
        this.updateForm.email.trim() !== this.originalUser.email ||
        this.updateForm.newPassword !== '';

      if (!hasChanges) {
        return false;
      }
    }

    return true;
  }

  updateUserInfo(): void {
    const user = this.originalUser;
    if (!user || this.isSubmitting()) {
      return;
    }

    if (!isValidEmail(this.updateForm.email)) {
      this.passwordError.set('Vui lòng nhập email hợp lệ');
      return;
    }

    if (this.updateForm.newPassword) {
      if (!isStrongPassword(this.updateForm.newPassword)) {
        this.passwordError.set(
          'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt',
        );
        return;
      }

      if (!this.isPasswordMatch()) {
        this.passwordError.set('Mật khẩu xác nhận không khớp');
        return;
      }
    }

    this.passwordError.set('');

    if (!this.isFormValid()) {
      this.router.navigate(['/']);
      return;
    }

    const payload: UserInfoUpdate = {
      fullname: this.updateForm.fullname.trim(),
      email: this.updateForm.email.trim(),
      username: user.username,
      newPassword: this.updateForm.newPassword || '',
    };

    this.isSubmitting.set(true);
    this.userService
      .updateUserInfo(user.id, payload)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notifications.success('Thông tin đã được cập nhật. Vui lòng đăng nhập lại.');
          this.authService.logout();
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.notifications.error(
            extractErrorMessage(error, 'Không thể cập nhật thông tin tài khoản.'),
          );
        },
      });
  }

  cancel(): void {
    this.router.navigate(['/']);
  }

  isValidEmail(email: string): boolean {
    return isValidEmail(email);
  }

  isPasswordMatch(): boolean {
    return (
      this.updateForm.newPassword === this.updateForm.confirmPassword &&
      this.updateForm.newPassword !== ''
    );
  }

  navigateToAdmin(): void {
    this.router.navigate(['/admin']);
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
  }
}
