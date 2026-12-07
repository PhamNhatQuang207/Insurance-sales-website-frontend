import { CommonModule, CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink, MatExpansionModule, MatIconModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  readonly product = signal<Product | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap(() => {
          this.product.set(null);
          this.isLoading.set(true);
          this.errorMessage.set('');
        }),
        switchMap((params) => {
          const slug = params.get('slug');
          if (!slug) {
            this.isLoading.set(false);
            this.errorMessage.set('Không tìm thấy mã sản phẩm.');
            return EMPTY;
          }

          return this.productService.getProductBySlug(slug).pipe(
            catchError((error) => {
              this.errorMessage.set(
                extractErrorMessage(error, 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.'),
              );
              this.isLoading.set(false);
              this.product.set(null);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.product.set(data);
        this.isLoading.set(false);
        this.errorMessage.set('');
      });
  }

  reload(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.productService
      .getProductBySlug(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.product.set(data);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.errorMessage.set(
            extractErrorMessage(error, 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.'),
          );
          this.isLoading.set(false);
        },
      });
  }
}
