import { Routes } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail'; // Import component của bạn
export const routes: Routes = [
    { path: 'products/:slug', component: ProductDetail },
];
