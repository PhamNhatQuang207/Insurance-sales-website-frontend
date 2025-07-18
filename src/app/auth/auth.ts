import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserCreateDto } from '../interface/user-create-dto';
import { UserLoginDto } from '../interface/user-login-dto';
import { AuthService } from '../service/auth.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-auth',
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.html',
  styleUrls: ['./auth.css']
})
export class Auth implements OnInit {
  @Input() showPopup: boolean = false;
  @Output() close = new EventEmitter<void>();

  isLoginMode: boolean = true;

  // Login form model
  loginForm = {
    username: '',
    password: ''
  };

  // Registration form model
  registerForm = {
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    // Reset forms when switching modes
    this.resetForms();
  }

  closePopup() {
    this.resetForms();
    this.close.emit();
  }

  onClose(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('auth-popup')) {
      this.closePopup();
    }
  }

  resetForms() {
    this.loginForm = {
      username: '',
      password: ''
    };
    this.registerForm = {
      fullname: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    };
  }

  onLogin() {
    const UserLogin: UserLoginDto = {
      username: this.loginForm.username,
      password: this.loginForm.password
    };
    this.authService.login(UserLogin).subscribe({
      next: (response) => {
        alert('Đăng nhập thành công!');
        this.closePopup(); // Close the popup
        this.router.navigate(['/home']);
      },
      error: (error) => {
        console.error('Error logging in user:', error);
        alert('Đăng nhập không thành công. Vui lòng kiểm tra lại tên đăng nhập và mật khẩu.');
      }
    });
  }

  onRegister() {
    
    // Validate email
    if (!this.isValidEmail(this.registerForm.email)) {
      alert('Vui lòng nhập email hợp lệ!');
      return;
    }

    // Validate password strength
    if (!this.isStrongPassword(this.registerForm.password)) {
      alert('Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt!');
      return;
    }

    // Validate password confirmation
    if (!this.isPasswordMatch()) {
      alert('Mật khẩu xác nhận không khớp!');
      return;
    }
    const User: UserCreateDto = {
      username: this.registerForm.username,
      password: this.registerForm.password,
      email: this.registerForm.email,
      fullname: this.registerForm.fullname
    };
    this.authService.register(User).subscribe({
      next: (response) => {
        alert('Đăng ký thành công!');
        this.closePopup(); // Close the popup
        // Switch to login mode after successful registration
        this.isLoginMode = true;
      },
      error: (error) => {
        console.error('Error registering user:', error);
        alert('Đăng ký không thành công. Tên người dùng đã có người sử dụng.');
      }
    });
  }

  // Email validation method
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Strong password validation method
  isStrongPassword(password: string): boolean {
    // At least 8 characters, contains uppercase, lowercase, number, and special character
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongPasswordRegex.test(password);
  }

  // Password confirmation validation method
  isPasswordMatch(): boolean {
    return this.registerForm.password === this.registerForm.confirmPassword && 
           this.registerForm.password !== '';
  }

}
