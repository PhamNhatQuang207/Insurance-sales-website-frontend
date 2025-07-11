import { Routes } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail';
import { Checkout } from './checkout/checkout';
import { Page } from './page/page';
export const routes: Routes = [
    { path: '', redirectTo: '/products/bao-hiem-tai-nan-va-suc-khoe-ca-nhan', pathMatch: 'full' }, // Default redirect
    { path: 'products/:slug', component: ProductDetail },
    { path: 'checkout', component: Checkout }, 
    { path: 'page/:pageName', component: Page } 
];
