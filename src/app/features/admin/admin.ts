import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { StaticPage } from '../../core/models/page.model';
import { NotificationService } from '../../core/services/notification.service';
import { PageService } from '../../core/services/page.service';
import { extractErrorMessage } from '../../core/utils/http-error.util';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent implements OnInit {
  private readonly pageService = inject(PageService);
  private readonly notifications = inject(NotificationService);

  readonly staticPages = signal<StaticPage[]>([]);
  readonly selectedPage = signal<StaticPage | null>(null);
  readonly isEditing = signal(false);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly expandedSections = signal<Record<string, boolean>>({});

  ngOnInit(): void {
    this.loadPages();
  }

  loadPages(): void {
    this.loading.set(true);
    this.error.set(null);

    this.pageService
      .getAllPages()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (pages) => {
          this.staticPages.set(pages);
          const currentSelected = this.selectedPage();
          if (currentSelected) {
            const refreshed = pages.find((p) => p.pageName === currentSelected.pageName);
            this.selectedPage.set(refreshed ? structuredClone(refreshed) : null);
          }
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 401) {
            this.error.set(
              'Bạn không có quyền truy cập. Vui lòng đăng nhập lại với tài khoản Admin.',
            );
          } else if (err instanceof HttpErrorResponse && err.status === 403) {
            this.error.set('Bạn không có quyền Admin để truy cập trang này.');
          } else {
            this.error.set(extractErrorMessage(err, 'Không thể tải danh sách trang.'));
          }
        },
      });
  }

  selectPage(page: StaticPage): void {
    this.selectedPage.set(structuredClone(page));
    this.isEditing.set(false);
  }

  startEdit(): void {
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    this.isEditing.set(false);
    const current = this.selectedPage();
    if (!current) {
      return;
    }

    const originalPage = this.staticPages().find((p) => p.pageName === current.pageName);
    if (originalPage) {
      this.selectedPage.set(structuredClone(originalPage));
    }
  }

  saveChanges(): void {
    const pageToSave = this.selectedPage();
    if (!pageToSave || !pageToSave.pageName || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.pageService
      .updatePage(pageToSave.pageName, pageToSave)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updatedPage) => {
          this.staticPages.update((pages) =>
            pages.map((p) => (p.pageName === updatedPage.pageName ? updatedPage : p)),
          );
          this.selectedPage.set(structuredClone(updatedPage));
          this.isEditing.set(false);
          this.notifications.success('Cập nhật trang thành công!');
        },
        error: (err) => {
          this.notifications.error(extractErrorMessage(err, 'Không thể lưu thay đổi trang.'));
        },
      });
  }

  addSection(): void {
    this.selectedPage.update((current) => {
      if (!current) {
        return null;
      }
      return {
        ...current,
        sections: [...current.sections, { title: '', content: '' }],
      };
    });
  }

  removeSection(index: number): void {
    this.selectedPage.update((current) => {
      if (!current || current.sections.length <= 1) {
        return current;
      }
      return {
        ...current,
        sections: current.sections.filter((_, idx) => idx !== index),
      };
    });
  }

  toggleSection(sectionIndex: number): void {
    const pageName = this.selectedPage()?.pageName;
    if (!pageName) {
      return;
    }
    const key = `${pageName}_${sectionIndex}`;
    this.expandedSections.update((state) => ({
      ...state,
      [key]: !state[key],
    }));
  }

  isSectionExpanded(sectionIndex: number): boolean {
    const pageName = this.selectedPage()?.pageName;
    if (!pageName) {
      return false;
    }
    return Boolean(this.expandedSections()[`${pageName}_${sectionIndex}`]);
  }

  previewContent(content: string | null): string {
    if (!content) {
      return '';
    }
    const plain = content.replace(/<[^>]*>/g, '');
    return plain.length > 100 ? `${plain.slice(0, 100)}...` : plain;
  }
}
