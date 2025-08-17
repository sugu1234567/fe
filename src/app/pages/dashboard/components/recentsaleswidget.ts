import { Component, OnInit, inject } from '@angular/core';
import { RippleModule } from 'primeng/ripple';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { DashboardService, RecentSoldProductResponse } from '../../service/dashboard.service';

@Component({
    standalone: true,
    selector: 'app-recent-sales-widget',
    imports: [CommonModule, TableModule, ButtonModule, RippleModule],
    template: `
        <div class="card !mb-8">
            <div class="font-semibold text-xl mb-4">Sản phẩm bán gần đây</div>
            <p-table [value]="recentProducts" [paginator]="true" [rows]="5" responsiveLayout="scroll" [loading]="loading">
                <ng-template #header>
                    <tr>
                        <th>Hình ảnh</th>
                        <th pSortableColumn="productName">Tên sản phẩm <p-sortIcon field="productName"></p-sortIcon></th>
                        <th pSortableColumn="price">Giá <p-sortIcon field="price"></p-sortIcon></th>
                        <th pSortableColumn="quantitySold">Số lượng <p-sortIcon field="quantitySold"></p-sortIcon></th>
                        <th pSortableColumn="soldAt">Ngày bán <p-sortIcon field="soldAt"></p-sortIcon></th>
                        <th>Mã đơn hàng</th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td style="width: 10%; min-width: 5rem;">
                            <img [src]="product.imageUrl || '/assets/images/no-image.png'" 
                                 class="shadow-lg" 
                                 [alt]="product.productName" 
                                 width="50" 
                                 style="border-radius: 4px;" />
                        </td>
                        <td style="width: 25%; min-width: 8rem;">{{product.productName}}</td>
                        <td style="width: 20%; min-width: 8rem;">{{formatCurrency(product.price)}}</td>
                        <td style="width: 15%; min-width: 5rem;">{{product.quantitySold}}</td>
                        <td style="width: 20%; min-width: 8rem;">{{formatDate(product.soldAt)}}</td>
                        <td style="width: 10%; min-width: 6rem;">
                            <span class="text-primary font-medium">{{product.orderNumber}}</span>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #empty>
                    <tr>
                        <td colspan="6" class="text-center p-4">
                            <div class="text-muted-color">Không có dữ liệu sản phẩm bán gần đây</div>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class RecentSalesWidget implements OnInit {
    recentProducts: RecentSoldProductResponse[] = [];
    loading = false;
    private dashboardService = inject(DashboardService);

    ngOnInit() {
        this.loadRecentProducts();
    }

    private loadRecentProducts() {
        this.loading = true;
        this.dashboardService.getRecentSoldProducts().subscribe({
            next: (response) => {
                this.recentProducts = response.data;
                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading recent products:', error);
                this.loading = false;
            }
        });
    }

    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
}