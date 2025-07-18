import { Component, OnInit } from '@angular/core';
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
  styleUrls: ['./admin.css']
})
export class Admin implements OnInit {
  staticPages: StaticPage[] = [];
  selectedPage: StaticPage | null = null;
  isEditing = false;
  expandedSections: { [key: string]: boolean } = {};
  loading = false;
  error: string | null = null;

  constructor(private pageService: PageService) { }

  ngOnInit(): void {
    this.loadPages();
  }

  loadPages(): void {
    this.loading = true;
    this.error = null;
    
    this.pageService.getAllPages().subscribe({
      next: (pages) => {
        this.staticPages = pages;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading pages:', error);
        this.error = 'Failed to load pages. Please check if you are logged in as admin.';
        this.loading = false;
      }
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
      const originalPage = this.staticPages.find(p => p.pageName === this.selectedPage!.pageName);
      if (originalPage) {
        this.selectedPage = { ...originalPage };
      }
    }
  }

  saveChanges(): void {
    if (this.selectedPage) {
      // Find and update the page in staticPages array
      const index = this.staticPages.findIndex(p => p.pageName === this.selectedPage!.pageName);
      if (index !== -1) {
        this.staticPages[index] = { ...this.selectedPage };
      }
      this.isEditing = false;
      
      // TODO: Send changes to backend
      console.log('Saving changes for page:', this.selectedPage.pageName);
    }
  }

  addSection(): void {
    if (this.selectedPage) {
      this.selectedPage.sections.push({
        title: '',
        content: ''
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
    return contentStr.replace(/<[^>]*>/g, '').substring(0, 100) + (contentStr.length > 100 ? '...' : '');
  }
}
