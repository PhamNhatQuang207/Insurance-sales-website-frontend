import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../service/category.service';
import { CategoryHeader } from '../interface/category-header';
import { Auth } from '../auth/auth';
import { AuthService } from '../service/auth.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-header',
  imports: [RouterModule, CommonModule, Auth],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit, OnDestroy {
  showAuthPopup = false;
  personalCategories: CategoryHeader[] = [];
  businessCategories: CategoryHeader[] = [];
  isAuthenticated = false;
  userDetail: any = null; // Add userDetail as a component property
  private authSubscription: Subscription = new Subscription();
  constructor(
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router) { }
  ngOnInit(): void {
    this.authSubscription = this.authService.isAuthenticated$.subscribe(
      isAuth => {
        this.isAuthenticated = isAuth;
        if (isAuth) {
          this.userDetail = this.authService.getUserDetail();
        } else {
          this.userDetail = null;
        }
      }
    );
    this.categoryService.getPersonalCategories().subscribe({
      next: (data) => {
        this.personalCategories = data;
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu cá nhân:', err);
      }
    });

    this.categoryService.getBusinessCategories().subscribe({
      next: (data) => {
        this.businessCategories = data;
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu doanh nghiệp:', err);
      }
    });
  }
  ngOnDestroy(): void {
    // Clean up subscription to prevent memory leaks
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }
  showLogin(): void {
    this.showAuthPopup = true;
  }

  // Method to handle logout
  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
    alert('Đã đăng xuất thành công!');
  }

  // Method to close auth popup
  closeAuthPopup(): void {
    this.showAuthPopup = false;
  }
}
