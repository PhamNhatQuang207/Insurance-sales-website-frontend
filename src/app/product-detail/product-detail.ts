import { CommonModule } from '@angular/common';
import { Component, OnDestroy,OnInit,ChangeDetectorRef,inject } from '@angular/core';
import { RouterModule,ActivatedRoute } from '@angular/router';
import { Product } from '../interface/product';
import { ProductService } from '../service/product.service';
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
  public product: Product | undefined;
  public isLoading: boolean = true;
  public errorMessage: string = '';
  private routeSubscription: Subscription | undefined;
  private cdr = inject(ChangeDetectorRef);
  
  constructor(
    private route: ActivatedRoute,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        
        this.product = undefined;
        this.isLoading = true;
        this.errorMessage = '';
        this.cdr.detectChanges(); 
        
        console.log('Loading product with slug:', slug);
        
        this.productService.getProductBySlug(slug).subscribe({
          next: (data) => { 
            this.product = data;
            this.isLoading = false;
            this.errorMessage = '';
            this.cdr.markForCheck();
            this.cdr.detectChanges();
            setTimeout(() => {
              this.cdr.markForCheck();
              this.cdr.detectChanges();
              console.log('Delayed change detection triggered');
            }, 0);
          },
          error: (err) => {
            console.log('=== HTTP Error received ===');
            console.log('Error:', err);
            
            this.errorMessage = 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại sau.';
            this.isLoading = false;
            this.product = undefined;
            
            console.log('Error state set - isLoading:', this.isLoading);
            console.log('Error message:', this.errorMessage);
            
            this.cdr.detectChanges();
            setTimeout(() => {
              this.cdr.detectChanges();
            }, 0);
          }
        });
      } else {
        this.product = undefined;
        this.errorMessage = 'Không tìm thấy slug sản phẩm.';
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}
