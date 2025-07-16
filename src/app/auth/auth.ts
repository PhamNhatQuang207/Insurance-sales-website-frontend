import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

  constructor() { }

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
    console.log('Login form submitted:', this.loginForm);
    // Add your login logic here
  }

  onRegister() {
    console.log('Register form submitted:', this.registerForm);
    // Add your registration logic here
    if (this.registerForm.password !== this.registerForm.confirmPassword) {
      alert('Mật khẩu xác nhận không khớp!');
      return;
    }
  }
}
