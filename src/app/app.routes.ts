import { Routes } from '@angular/router';
import { ProductDetail } from './product-detail/product-detail';
import { Checkout } from './checkout/checkout';
import { Page } from './page/page';
import { Home } from './home/home'; 
import { Account } from './account/account';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/page/ve-bic', pathMatch: 'full' }, 
    { path: 'products/:slug', component: ProductDetail },
    { path: 'checkout', component: Checkout }, 
    { path: 'page/:pageName', component: Page },
    { path: 'home', component: Home },
    { path: 'account', component: Account, canActivate: [authGuard] }
];
