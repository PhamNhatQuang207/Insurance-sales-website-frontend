import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { UserLoginDto, UserRegisterDto } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';
import { isStrongPassword, isValidEmail } from '../../../core/utils/validators.util';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.html',
  styleUrl: './auth-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthModalComponent {
  readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  readonly isLoginMode = signal(true);
  readonly isSubmitting = signal(false);

  loginForm: UserLoginDto = {
    username: '',
    password: '',
  };

  registerForm = {
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  };

  toggleMode(): void {
    this.isLoginMode.update((mode) => !mode);
    this.resetForms();
  }

  closePopup(): void {
    this.resetForms();
    this.isLoginMode.set(true);
    this.authService.closeAuthModal();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('auth-popup')) {
      this.closePopup();
    }
  }

  onLogin(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.authService
      .login(this.loginForm)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notifications.success('Đăng nhập thành công!');
          this.closePopup();
          this.router.navigate(['/home']);
        },
        error: (error) => {
          const message = extractErrorMessage(
            error,
            'Đăng nhập không thành công. Vui lòng kiểm tra lại tên đăng nhập và mật khẩu.',
          );
          this.notifications.error(message);
        },
      });
  }

  onRegister(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (!this.isValidEmail(this.registerForm.email)) {
      this.notifications.warning('Vui lòng nhập email hợp lệ!');
      return;
    }

    if (!this.isStrongPassword(this.registerForm.password)) {
      this.notifications.warning(
        'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt!',
      );
      return;
    }

    if (!this.isPasswordMatch()) {
      this.notifications.warning('Mật khẩu xác nhận không khớp!');
      return;
    }

    const payload: UserRegisterDto = {
      username: this.registerForm.username.trim(),
      password: this.registerForm.password,
      email: this.registerForm.email.trim(),
      fullname: this.registerForm.fullname.trim(),
    };

    this.isSubmitting.set(true);
    this.authService
      .register(payload)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          const registeredUsername = payload.username;
          this.resetForms();
          this.loginForm.username = registeredUsername;
          this.isLoginMode.set(true);
          this.notifications.success('Đăng ký thành công! Vui lòng đăng nhập.');
        },
        error: (error) => {
          const message = extractErrorMessage(
            error,
            'Đăng ký không thành công. Tên người dùng có thể đã tồn tại.',
          );
          this.notifications.error(message);
        },
      });
  }

  isValidEmail(email: string): boolean {
    return isValidEmail(email);
  }

  isStrongPassword(password: string): boolean {
    return isStrongPassword(password);
  }

  isPasswordMatch(): boolean {
    return (
      this.registerForm.password === this.registerForm.confirmPassword &&
      this.registerForm.password !== ''
    );
  }

  private resetForms(): void {
    this.loginForm = {
      username: '',
      password: '',
    };
    this.registerForm = {
      fullname: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    };
  }
}
