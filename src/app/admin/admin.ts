import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageService } from '../service/page.service';
import { StaticPage, Section } from '../interface/static-page';
import { SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class Admin implements OnInit {
  staticPages: StaticPage[] = [];
  selectedPage: StaticPage | null = null;
  isEditing = false;
  expandedSections: { [key: string]: boolean } = {};
  loading = false;
  error: string | null = null;

  constructor(
    private pageService: PageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Add a small delay to ensure authentication token is available
    setTimeout(() => {
      this.loadPages();
    }, 200);
  }

  loadPages(): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges(); // Force UI update for loading state

    this.pageService.getAllPages().subscribe({
      next: (pages) => {
        this.staticPages = pages;
        this.loading = false;
        this.cdr.markForCheck();
        this.cdr.detectChanges();
        setTimeout(() => {
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error) => {
        console.error('Error loading pages:', error);
        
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
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
    });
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
      this.pageService
        .updatePage(this.selectedPage.pageName!, this.selectedPage)
        .subscribe({
          next: (updatedPage) => {
            console.log('Page updated successfully:', updatedPage.pageName);
            // Reload the entire page to see new content across the website
            window.location.reload();
            alert('Cập nhật trang thành công!');
          },
          error: (error) => {
            console.error('Error updating page:', error);
            // Reset to original data on error
            this.cancelEdit();
          },
        });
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
