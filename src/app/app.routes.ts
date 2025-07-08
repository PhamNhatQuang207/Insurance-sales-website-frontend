import { Routes } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail'; // Import component của bạn

export const routes: Routes = [
    { path: '', redirectTo: '/products/bao-hiem-tai-nan-va-suc-khoe-ca-nhan', pathMatch: 'full' }, // Default redirect
    { path: 'products/:slug', component: ProductDetail },
    { path: '**', redirectTo: '/products/bao-hiem-tai-nan-va-suc-khoe-ca-nhan' } // Wildcard route for 404s
];
