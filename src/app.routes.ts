import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Notfound } from './app/pages/notfound/notfound';
import { ProductDetailComponent } from './app/pages/home/homePages/components/product-detail/product-detail.component';
import { HomeComponent } from './app/pages/home/homePages/components/home-component/home-component.component';
import { CartComponent } from './app/pages/home/homePages/components/cart/cart.component';
import { ProfileComponent } from './app/pages/home/homePages/components/profile/profile.component';
import { CheckoutComponent } from './app/pages/home/homePages/components/checkout/checkout.component';
import { Login } from './app/pages/auth/login';
import { PaymentResultComponent } from './app/pages/home/homePages/components/payment-result/payment-result.component';
import { authGuard } from './app/pages/auth/Guard';
import { ProductCategoryComponent } from './app/pages/home/homePages/components/product-category/product-category.component';
import { Register } from './app/pages/auth/register';
import { ForgotPassword } from './app/pages/auth/forgot-password';
import { ResetPassword } from './app/pages/auth/reset-password';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard], // Guard cho admin area
        data: { requiredRole: 'ADMIN' }, // Chỉ admin mới vào được
        children: [
            { path: '', component: Dashboard },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') },
        ]
    },
    { path: 'notfound', component: Notfound },
    
    // CÁC TRANG CÔNG KHAI - KHÔNG CẦN ĐĂNG NHẬP
    { path: 'product', component: ProductCategoryComponent },
    { path: 'product-detail/:id', component: ProductDetailComponent },
    { path: 'homes', component: HomeComponent },
    
    // CÁC TRANG CẦN ĐĂNG NHẬP
    { path: 'cart', component: CartComponent, canActivate: [authGuard] },
    { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
    { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
    { path: 'payment-result', component: PaymentResultComponent, canActivate: [authGuard] },
    
    // CÁC TRANG AUTH
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'forgot-password', component: ForgotPassword },
    { path: 'reset-password/:token', component: ResetPassword },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    
    { path: '**', redirectTo: '/notfound' }
];