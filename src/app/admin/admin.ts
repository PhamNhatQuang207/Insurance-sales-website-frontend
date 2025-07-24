import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageService } from '../service/page.service';
import { StaticPage, Section } from '../interface/static-page';
import { SafeHtml } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { AuthService } from '../service/auth.service';
import { delay, retry } from 'rxjs/operators';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class Admin implements OnInit, OnDestroy {
  staticPages: StaticPage[] = [];
  selectedPage: StaticPage | null = null;
  isEditing = false;
  expandedSections: { [key: string]: boolean } = {};
  loading = false;
  error: string | null = null;

  private subscriptions: Subscription[] = [];
  private destroyed = false;

  constructor(
    private pageService: PageService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Wait for authentication to be ready before loading pages
    this.waitForAuthAndLoad();
  }

  private waitForAuthAndLoad(): void {
    // Check if user is already authenticated
    if (this.authService.isLoggedIn() && this.authService.getToken()) {
      this.loadPages();
      return;
    }

    // If not authenticated or no token, wait for authentication state changes
    const authSub = this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated && this.authService.getToken()) {
        // Small delay to ensure token is properly set
        setTimeout(() => {
          if (!this.destroyed) {
            this.loadPages();
          }
        }, 100);
        authSub.unsubscribe();
      }
    });

    this.subscriptions.push(authSub);
    
    // Fallback: if no auth state change after 1 second, try loading anyway
    const fallbackTimeout = setTimeout(() => {
      if (!this.destroyed && this.staticPages.length === 0) {
        console.log('Fallback: loading pages after timeout');
        this.loadPages();
      }
    }, 1000);

    // Clean up timeout on destroy
    this.subscriptions.push({
      unsubscribe: () => clearTimeout(fallbackTimeout)
    } as Subscription);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
  }

  loadPages(): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    // Double-check authentication before making the request
    if (!this.authService.isLoggedIn() || !this.authService.getToken()) {
      console.log('Not authenticated, skipping page load');
      this.loading = false;
      this.error = 'Bạn cần đăng nhập để truy cập trang này.';
      this.cdr.detectChanges();
      return;
    }
    const subscription = this.pageService.getAllPages()
      .pipe(
        delay(50), // Small delay to ensure token is ready
        retry(1) // Retry once if failed
      )
      .subscribe({
        next: (pages) => {
          if (!this.destroyed) {
            this.staticPages = pages;
            this.loading = false;
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          console.error('Error loading pages:', error);
          
          if (!this.destroyed) {
            // Handle different error types
            if (error.status === 401) {
              this.error = 'Bạn không có quyền truy cập. Vui lòng đăng nhập lại với tài khoản Admin.';
            } else if (error.status === 403) {
              this.error = 'Bạn không có quyền Admin để truy cập trang này.';
            } else {
              this.error = 'Failed to load pages. Please check if you are logged in as admin.';
            }
            
            this.loading = false;
            this.cdr.detectChanges();
          }
        },
      });

    this.subscriptions.push(subscription);
  }

  selectPage(page: StaticPage): void {
    this.selectedPage = { ...page };
    this.isEditing = false;
  }

  startEdit(): void {
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    // Reset selected page to original data
    if (this.selectedPage) {
      const originalPage = this.staticPages.find(
        (p) => p.pageName === this.selectedPage!.pageName
      );
      if (originalPage) {
        this.selectedPage = { ...originalPage };
      }
    }
  }

  saveChanges(): void {
    if (this.selectedPage) {
      // Send the changed page to backend using POST method
      const subscription = this.pageService
        .updatePage(this.selectedPage.pageName!, this.selectedPage)
        .subscribe({
          next: (updatedPage) => {
            if (!this.destroyed) {
              console.log('Page updated successfully:', updatedPage.pageName);
              alert('Cập nhật trang thành công!');
              // Reload the pages data instead of entire page
              this.loadPages();
            }
          },
          error: (error) => {
            if (!this.destroyed) {
              console.error('Error updating page:', error);
              // Reset to original data on error
              this.cancelEdit();
            }
          },
        });

      this.subscriptions.push(subscription);
    }
  }

  addSection(): void {
    if (this.selectedPage) {
      this.selectedPage.sections.push({
        title: '',
        content: '',
      });
    }
  }

  removeSection(index: number): void {
    if (this.selectedPage && this.selectedPage.sections.length > 1) {
      this.selectedPage.sections.splice(index, 1);
    }
  }

  toggleSection(sectionIndex: number): void {
    const key = `${this.selectedPage?.pageName}_${sectionIndex}`;
    this.expandedSections[key] = !this.expandedSections[key];
  }

  isSectionExpanded(sectionIndex: number): boolean {
    const key = `${this.selectedPage?.pageName}_${sectionIndex}`;
    return this.expandedSections[key] || false;
  }

  previewContent(content: string | SafeHtml | null): string {
    if (!content) return '';
    // Convert to string
    const contentStr = typeof content === 'string' ? content : String(content);
    // Remove HTML tags for preview
    return (
      contentStr.replace(/<[^>]*>/g, '').substring(0, 100) +
      (contentStr.length > 100 ? '...' : '')
    );
  }
}
