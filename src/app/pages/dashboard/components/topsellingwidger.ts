import { Component, OnInit, inject } from '@angular/core';
import { RippleModule } from 'primeng/ripple';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { DashboardService, TopSellingProductResponse } from '../../service/dashboard.service';

@Component({
    standalone: true,
    selector: 'app-top-selling-widget',
    imports: [CommonModule, TableModule, ButtonModule, RippleModule],
    template: `
        <div class="card !mb-8">
            <div class="font-semibold text-xl mb-4">Sản phẩm bán chạy nhất tháng</div>
            <p-table [value]="topProducts" [paginator]="true" [rows]="5" responsiveLayout="scroll" [loading]="loading">
                <ng-template #header>
                    <tr>
                        <th>Hình ảnh</th>
                        <th pSortableColumn="productName">Tên sản phẩm <p-sortIcon field="productName"></p-sortIcon></th>
                        <th pSortableColumn="price">Giá <p-sortIcon field="price"></p-sortIcon></th>
                        <th pSortableColumn="totalSold">Đã bán <p-sortIcon field="totalSold"></p-sortIcon></th>
                        <th pSortableColumn="totalRevenue">Doanh thu <p-sortIcon field="totalRevenue"></p-sortIcon></th>
                    </tr>
                </ng-template>
                <ng-template #body let-product>
                    <tr>
                        <td style="width: 15%; min-width: 5rem;">
                            <img [src]="product.imageUrl || '/assets/images/no-image.png'" 
                                 class="shadow-lg" 
                                 [alt]="product.productName" 
                                 width="50" 
                                 style="border-radius: 4px;" />
                        </td>
                        <td style="width: 30%; min-width: 8rem;">{{product.productName}}</td>
                        <td style="width: 20%; min-width: 8rem;">{{formatCurrency(product.price)}}</td>
                        <td style="width: 15%; min-width: 5rem;">
                            <span class="font-semibold text-primary">{{product.totalSold}}</span>
                        </td>
                        <td style="width: 20%; min-width: 8rem;">
                            <span class="font-semibold text-green-600">{{formatCurrency(product.totalRevenue)}}</span>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #empty>
                    <tr>
                        <td colspan="5" class="text-center p-4">
                            <div class="text-muted-color">Không có dữ liệu sản phẩm bán chạy</div>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class TopSellingWidget implements OnInit {
    topProducts: TopSellingProductResponse[] = [];
    loading = false;
    private dashboardService = inject(DashboardService);

    ngOnInit() {
        this.loadTopProducts();
    }

    private loadTopProducts() {
        this.loading = true;
        this.dashboardService.getTopSellingProducts().subscribe({
            next: (response) => {
                this.topProducts = response.data;
                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading top products:', error);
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
}