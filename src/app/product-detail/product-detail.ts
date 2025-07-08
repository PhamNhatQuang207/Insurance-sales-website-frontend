import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { RouterModule,ActivatedRoute } from '@angular/router';
import { OnInit } from '@angular/core';
import { Product } from '../product';
import { ProductService } from '../product.service';
import { Subscription } from 'rxjs';

import { MatExpansionModule } from '@angular/material/expansion'; 
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule,RouterModule, MatExpansionModule, MatIconModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit ,OnDestroy {
product: Product | undefined;
  isLoading: boolean = true;
  errorMessage: string = '';
  private routeSubscription: Subscription | undefined;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        // Reset state before loading new product
        this.product = undefined;
        this.isLoading = true;
        this.errorMessage = '';
        
        console.log('Loading product with slug:', slug);
        
        this.productService.getProductBySlug(slug).subscribe({
          next: (data) => {
            this.product = data;
            this.isLoading = false;
            console.log('Dữ liệu sản phẩm:', this.product);
          },
          error: (err) => {
            this.errorMessage = 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.';
            this.isLoading = false;
            console.error('Lỗi khi tải sản phẩm:', err);
          }
        });
      } else {
        this.product = undefined;
        this.errorMessage = 'Không tìm thấy slug sản phẩm.';
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}
