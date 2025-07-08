import { Routes } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail'; // Import component của bạn

export const routes: Routes = [
    { path: '', redirectTo: '/products/bao-hiem-cay-cao-su', pathMatch: 'full' }, // Default redirect
    { path: 'products/:slug', component: ProductDetail },
    { path: '**', redirectTo: '/products/bao-hiem-cay-cao-su' } // Wildcard route for 404s
];
