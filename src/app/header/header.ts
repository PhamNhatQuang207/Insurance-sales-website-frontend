import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  NgZone,
} from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../service/category.service';
import { CategoryHeader } from '../interface/category-header';
import { Auth } from '../auth/auth';
import { AuthService } from '../service/auth.service';
import { Subscription, forkJoin, retry, finalize, delay, of } from 'rxjs';
@Component({
  selector: 'app-header',
  imports: [RouterModule, CommonModule, Auth],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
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
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    // Handle authentication
    this.authSubscription = this.authService.isAuthenticated$.subscribe(
      (isAuth) => {
        this.isAuthenticated = isAuth;
        if (isAuth) {
          this.userDetail = this.authService.getUserDetail();
        } else {
          this.userDetail = null;
        }
        this.cdr.detectChanges();
      }
    );

    // Priority load personal categories first (the problematic ones)
    this.loadPersonalCategories();

    // Then load all categories together after a slight delay
    of(null)
      .pipe(delay(100))
      .subscribe(() => {
        this.loadCategories();
      });
  }

  /**
   * Priority load personal categories (the problematic ones)
   */
  private loadPersonalCategories(): void {
    this.categoryService
      .getPersonalCategories()
      .pipe(
        retry(3) // Retry up to 3 times if there's an error
      )
      .subscribe({
        next: (data) => {
          this.personalCategories = data;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load priority personal categories:', err);
        },
      });
  }

  /**
   * Load both category types using forkJoin to handle them together
   */
  private loadCategories(): void {
    // Create a combined observable for both category API calls
    forkJoin({
      personal: this.categoryService.getPersonalCategories().pipe(
        retry(3) // Retry up to 3 times if there's an error
      ),
      business: this.categoryService.getBusinessCategories().pipe(
        retry(3) // Retry up to 3 times if there's an error
      ),
    }).subscribe({
      next: (results) => {
        this.personalCategories = results.personal;
        this.businessCategories = results.business;

        // Force change detection to update the view
        this.cdr.detectChanges();

      },
      error: (err) => {
        console.error('Failed to load categories:', err);

        // Attempt individual loading as fallback
        this.loadCategoriesSeparately();
      },
    });
  }
  /**
   * Fallback method to load categories individually if the combined approach fails
   */
  private loadCategoriesSeparately(): void {
    // Try to load personal categories
    this.categoryService
      .getPersonalCategories()
      .pipe(
        retry(3), // Retry up to 3 times
        finalize(() => this.cdr.detectChanges()) // Ensure UI updates when done
      )
      .subscribe({
        next: (data) => {
          this.personalCategories = data;
        },
        error: (err) => {
          console.error('Failed to load personal categories separately:', err);
          this.personalCategories = []; // Ensure it's an empty array
        },
      });

    // Try to load business categories
    this.categoryService
      .getBusinessCategories()
      .pipe(
        retry(3), // Retry up to 3 times
        finalize(() => this.cdr.detectChanges()) // Ensure UI updates when done
      )
      .subscribe({
        next: (data) => {
          this.businessCategories = data;
        },
        error: (err) => {
          console.error('Failed to load business categories separately:', err);
          this.businessCategories = []; // Ensure it's an empty array
        },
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
