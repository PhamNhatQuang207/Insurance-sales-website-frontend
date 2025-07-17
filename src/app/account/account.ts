import { Component,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { UserInfoUpdate } from '../interface/user-info-update';
import { UserService } from '../service/user.service';
import { AuthService } from '../service/auth.service';
@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './account.html',
  styleUrl: './account.css'
})
export class Account {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public userDetail: any;
  public originalUserDetail: any;
  public passwordError: string = '';
  
  constructor(){}
  
  updateForm = {
    fullname: '',
    email: '',
    username: '',
    newPassword: ''
  };
  
  // Method to validate password as user types
  validatePassword() {
    if (!this.updateForm.newPassword || this.updateForm.newPassword.length === 0) {
      this.passwordError = '';
      return;
    }
    
    if (!this.isStrongPassword(this.updateForm.newPassword)) {
      this.passwordError = 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt';
    } else {
      this.passwordError = '';
      // Also validate the confirmation password when the password is valid
      this.validateConfirmPassword();
    }
  }
  
  // Method to validate password confirmation as user types
  validateConfirmPassword() {
    if (!this.updateForm.newPassword) {
      return; // No validation needed if no password entered
    }
    
    const confirmPasswordEl = document.getElementById('confirmPassword') as HTMLInputElement;
    if (!confirmPasswordEl || !confirmPasswordEl.value) {
      return; // No validation if confirmation field is empty
    }
    
    // Check if passwords match but don't set the error message here
    // The template will show the error message based on isPasswordMatch()
  }
  
  ngOnInit() {
    if (this.authService) {
      this.userDetail = this.authService.getUserDetail();
      if (this.userDetail) {
        // Store original user details for comparison
        this.originalUserDetail = { ...this.userDetail };
        
        // Initialize form with current user details
        this.updateForm.fullname = this.userDetail.fullname || '';
        this.updateForm.email = this.userDetail.email || '';
        this.updateForm.username = this.userDetail.username || '';
        this.updateForm.newPassword = '';
      }
    }
  }
  updateUserInfo() {
    if (!this.userDetail) {
      console.error('User detail is not available');
      return;
    }
    if(this.updateForm.email){
      if(!this.isValidEmail(this.updateForm.email)) {
        this.passwordError = 'Vui lòng nhập email hợp lệ';
        return;
      }
    }
    // Validate password strength and matching if new password is provided
    if (this.updateForm.newPassword) {
      // Check password strength first
      if (!this.isStrongPassword(this.updateForm.newPassword)) {
        this.passwordError = 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt';
        return;
      }
      
      // Then check if passwords match
      if (!this.isPasswordMatch()) {
        this.passwordError = 'Mật khẩu xác nhận không khớp';
        return;
      }
    }
    
    // Clear any previous password errors
    this.passwordError = '';

    // Create update object with only changed fields (excluding username)
    const userInfoUpdate: UserInfoUpdate = {
      fullname: this.updateForm.fullname,
      email: this.updateForm.email,
      username: this.userDetail.username, // Keep the original username
      newPassword: this.updateForm.newPassword || '' // Include password only if provided
    };
    
    // Check if there are any changes (excluding username since it's disabled)
    const hasChanges = 
      this.updateForm.fullname !== this.originalUserDetail.fullname ||
      this.updateForm.email !== this.originalUserDetail.email ||
      this.updateForm.newPassword !== '';
      
    if (!hasChanges) {
      console.log('No changes detected');
      this.router.navigate(['/']);
      return;
    }

    console.log('Sending updated information:', userInfoUpdate);
    this.userService.UpdateUserInfo(this.userDetail.id, userInfoUpdate).subscribe({
      next: (response) => {
        console.log('User info updated successfully:', response);
        
        // Log the user out immediately after successful update
        alert('Thông tin đã được cập nhật. Vui lòng đăng nhập lại.');
        this.authService.logout();
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error updating user info:', error);
      }
    });
  }
  cancel() {
    this.router.navigate(['/']);
  }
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
    const confirmPasswordEl = document.getElementById('confirmPassword') as HTMLInputElement;
    const confirmPassword = confirmPasswordEl ? confirmPasswordEl.value : '';
    return this.updateForm.newPassword === confirmPassword && 
           this.updateForm.newPassword !== '';
  }
}
