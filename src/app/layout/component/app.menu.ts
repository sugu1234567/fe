import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> `
})
export class AppMenu {
    model: MenuItem[] = [];

    ngOnInit() {
        this.model = [
            {
                label: 'Trang chủ',
                items: [{ label: 'Trang chủ', icon: 'pi pi-fw pi-home', routerLink: ['/'] }]
            },
            {
                label: 'Quản lý',
                items: [
                    
                    { label: 'Quản lý danh mục', icon: 'pi pi-fw pi-align-justify', routerLink: ['/uikit/category'] },
                    { label: 'Quản lý sản phẩm', icon: 'pi pi-fw pi-barcode', routerLink: ['/uikit/product'] },
                    { label: 'Quản lý đơn hàng', icon: 'pi pi-fw pi-shopping-cart', routerLink: ['/uikit/order'] },
                    { label: 'Quản lý đánh giá', icon: 'pi pi-fw pi-comment', routerLink: ['/uikit/review'] },
                    // { label: 'Cart Management', icon: 'pi pi-fw pi-cart-arrow-down', routerLink: ['/uikit/cart'] },
                    { label: 'Quản lý khách hàng', icon: 'pi pi-fw pi-id-card', routerLink: ['/uikit/customer'] },
                    { label: 'Báo cáo thống kê', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/uikit/report'] },


                    // { label: 'Input', icon: 'pi pi-fw pi-check-square', routerLink: ['/uikit/input'] },
                    // { label: 'Button', icon: 'pi pi-fw pi-mobile', class: 'rotated-icon', routerLink: ['/uikit/button'] },
                ]
            }
        ];
    }
}
