import { CustomerComponent } from '../customer/customer.cmponent';
import { CrudComponent } from '../product/product.component';
import { Routes } from '@angular/router';
import { PanelsDemo } from './panelsdemo';
import { TimelineDemo } from './timelinedemo';
import { CategoryComponent } from '../category/category.component';
import { OrderComponent } from '../order/order.component';
import { ReviewComponent } from '../review/review.component';
import { CartComponent } from '../home/homePages/components/cart/cart.component';
import { ReportComponent } from '../report/report.component';

export default [
    { path: 'panel', data: { breadcrumb: 'Panel' }, component: PanelsDemo },
    { path: 'timeline', data: { breadcrumb: 'Timeline' }, component: TimelineDemo },
    { path: 'product', data: { breadcrumb: 'Product' }, component: CrudComponent },
    { path: 'category', data: { breadcrumb: 'Category' }, component: CategoryComponent },
    { path: 'customer', data: { breadcrumb: 'Customer' }, component: CustomerComponent },
    { path: 'order', data: { breadcrumb: 'Order' }, component: OrderComponent },
    { path: 'review', data: { breadcrumb: 'Review' }, component: ReviewComponent },
    { path: 'cart', data: { breadcrumb: 'Cart' }, component: CartComponent },
    { path: 'report', data: { breadcrumb: 'Report' }, component: ReportComponent },

    { path: '**', redirectTo: '/notfound' }
] as Routes;
