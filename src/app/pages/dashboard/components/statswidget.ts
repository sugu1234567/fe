import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, DashboardStatsResponse } from '../../service/dashboard.service';

@Component({
    standalone: true,
    selector: 'app-stats-widget',
    imports: [CommonModule],
    template: `
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Tổng số đơn hàng</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">
                            {{stats?.totalOrders || 0}}
                        </div>
                    </div>
                    <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-shopping-cart text-blue-500 !text-xl"></i>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Doanh thu tháng này</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">
                            {{formatCurrency(stats?.currentMonthRevenue || 0)}}
                        </div>
                    </div>
                    <div class="flex items-center justify-center bg-orange-100 dark:bg-orange-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-dollar text-orange-500 !text-xl"></i>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Đơn hàng chờ xử lý</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">
                            {{stats?.pendingOrders || 0}}
                        </div>
                    </div>
                    <div class="flex items-center justify-center bg-cyan-100 dark:bg-cyan-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-clock text-cyan-500 !text-xl"></i>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="col-span-12 lg:col-span-6 xl:col-span-3">
            <div class="card mb-0">
                <div class="flex justify-between mb-4">
                    <div>
                        <span class="block text-muted-color font-medium mb-4">Đơn hàng đang xử lý</span>
                        <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">
                            {{stats?.processingOrders || 0}}
                        </div>
                    </div>
                    <div class="flex items-center justify-center bg-purple-100 dark:bg-purple-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                        <i class="pi pi-cog text-purple-500 !text-xl"></i>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class StatsWidget implements OnInit {
    stats: DashboardStatsResponse | null = null;
    private dashboardService = inject(DashboardService);

    ngOnInit() {
        this.loadStats();
    }

    private loadStats() {
        this.dashboardService.getDashboardStats().subscribe({
            next: (data) => {
                this.stats = data;
            },
            error: (error) => {
                console.error('Error loading dashboard stats:', error);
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