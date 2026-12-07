import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { StaticPage } from '../../../core/models/page.model';
import { PageService } from '../../../core/services/page.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

interface RenderedSection {
  title: string | null;
  safeContent: SafeHtml | null;
}

interface RenderedPage {
  mainImage: string | null;
  headerTitle: string | null;
  pageTitle: string | null;
  sections: RenderedSection[];
}

@Component({
  selector: 'app-static-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './page.html',
  styleUrl: './page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaticPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pageService = inject(PageService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  readonly pageData = signal<RenderedPage | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap((params) => {
          const pageName = params.get('pageName');
          if (!pageName) {
            this.loading.set(false);
            this.error.set('Không tìm thấy tên trang.');
            return EMPTY;
          }

          return this.pageService.getPageContent(pageName).pipe(
            catchError((err) => {
              this.error.set(extractErrorMessage(err, 'Không thể tải nội dung trang.'));
              this.loading.set(false);
              this.pageData.set(null);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.pageData.set(this.toRenderedPage(data));
        this.loading.set(false);
      });
  }

  reload(): void {
    const pageName = this.route.snapshot.paramMap.get('pageName');
    if (!pageName) {
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.pageService
      .getPageContent(pageName)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.pageData.set(this.toRenderedPage(data));
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(extractErrorMessage(err, 'Không thể tải nội dung trang.'));
          this.loading.set(false);
        },
      });
  }

  private toRenderedPage(page: StaticPage): RenderedPage {
    const sections = Array.isArray(page.sections)
      ? page.sections.map((section) => ({
          title: section.title,
          safeContent: this.sanitizeContent(section.content),
        }))
      : [];

    return {
      mainImage: page.mainImage,
      headerTitle: page.headerTitle,
      pageTitle: page.pageTitle,
      sections,
    };
  }

  private sanitizeContent(content: unknown): SafeHtml | null {
    if (content === null || content === undefined) {
      return null;
    }

    if (typeof content === 'string') {
      return this.sanitizer.bypassSecurityTrustHtml(content);
    }

    if (typeof content === 'object') {
      try {
        const jsonStr = JSON.stringify(content, null, 2);
        return this.sanitizer.bypassSecurityTrustHtml(`<pre>${jsonStr}</pre>`);
      } catch {
        return this.sanitizer.bypassSecurityTrustHtml('<p>Unable to display content</p>');
      }
    }

    return this.sanitizer.bypassSecurityTrustHtml(String(content));
  }
}
