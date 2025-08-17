import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { Order, OrderDetail, OrderService, UpdateStatusRequest } from '../service/order.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-order-management',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        FormsModule,
        ButtonModule,
        RippleModule,
        ToastModule,
        ToolbarModule,
        InputTextModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        DropdownModule
    ],
    template: `
        <p-toast></p-toast>
        
        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <h2>Quản lý đơn hàng</h2>
            </ng-template>
        </p-toolbar>

        <p-table
            #dt
            [value]="orders()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['orderId', 'status', 'fullName', 'paymentMethod']"
            [tableStyle]="{ 'min-width': '75rem' }"
            [rowHover]="true"
            dataKey="orderId"
        >
            <ng-template #caption>
                <div class="flex items-center justify-between">
                    <h5 class="m-0">Danh sách đơn hàng</h5>
                    <p-iconfield>
                        <p-inputicon styleClass="pi pi-search" />
                        <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Tìm kiếm..." />
                    </p-iconfield>
                </div>
            </ng-template>
            <ng-template #header>
                <tr>
                    <th>Mã đơn hàng</th>
                    <th>Họ và Tên</th>
                    <th>Địa chỉ giao hàng</th>
                    <th pSortableColumn="totalPrice">Tổng tiền <p-sortIcon field="totalPrice"></p-sortIcon></th>
                    <th>Phương thức thanh toán</th>
                    <th>Trạng thái</th>
                    <th pSortableColumn="createdAt">Ngày tạo <p-sortIcon field="createdAt"></p-sortIcon></th>
                    <th style="min-width: 12rem"></th>
                </tr>
            </ng-template>
            <ng-template #body let-order>
                <tr>
                    <td>{{ order.orderId }}</td>
                    <td>{{ order.fullName}}</td>
                    <td>{{ order.shippingAddress }}</td>
                    <td>{{ order.totalPrice | currency: 'VND' }}</td>
                    <td>{{ order.paymentMethod }}</td>
                    <td>
                        <p-tag [severity]="getStatusSeverity(order.status)" [value]="getStatusLabel(order.status)"></p-tag>
                    </td>
                    <td>{{ order.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                    <td>
                        <p-button icon="pi pi-eye" class="mr-2" [rounded]="true" [outlined]="true" (click)="viewOrderDetails(order)" />
                        <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" (click)="openStatusDialog(order)" *ngIf="isAdmin && order.status !== 'COMPLETED' && order.status !== 'CANCELED'" />
                        <p-button icon="pi pi-times" severity="danger" [rounded]="true" [outlined]="true" (click)="cancelOrder(order)" *ngIf="order.status === 'PENDING'" />
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <!-- Order Details Dialog -->
        <p-dialog [(visible)]="orderDetailsDialog" [style]="{ width: '650px' }" header="Chi tiết đơn hàng" [modal]="true">
            <div *ngIf="selectedOrder">
                <div class="mb-4">
                    <h3>Thông tin đơn hàng</h3>
                    <div><strong>Mã đơn hàng:</strong> {{ selectedOrder.orderId }}</div>
                    <div><strong>Họ và Tên:</strong> {{ selectedOrder.fullName }}</div>
                    <div><strong>Địa chỉ giao hàng:</strong> {{ selectedOrder.shippingAddress }}</div>
                    <div><strong>Ghi chú:</strong> {{ selectedOrder.note || 'Không có' }}</div>
                    <div><strong>Trạng thái:</strong> {{ getStatusLabel(selectedOrder.status) }}</div>
                    <div><strong>Ngày đặt:</strong> {{ selectedOrder.createdAt | date: 'dd/MM/yyyy HH:mm' }}</div>
                    <div><strong>Phương thức thanh toán:</strong> {{ selectedOrder.paymentMethod }}</div>
                </div>
                
                <h3>Danh sách sản phẩm</h3>
                <p-table [value]="orderDetails()">
                    <ng-template #header>
                        <tr>
                            <th>Sản phẩm</th>
                            <th>Giá</th>
                            <th>Số lượng</th>
                            <th>Thành tiền</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-detail>
                        <tr>
                            <td>{{ detail.productName }}</td>
                            <td>{{ detail.price | currency: 'VND' }}</td>
                            <td>{{ detail.quantity }}</td>
                            <td>{{ detail.total | currency: 'VND' }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #footer>
                        <tr>
                            <td colspan="3" class="text-right"><strong>Tổng cộng:</strong></td>
                            <td><strong>{{ selectedOrder.totalPrice | currency: 'VND' }}</strong></td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </p-dialog>

        <!-- Update Status Dialog -->
        <p-dialog [(visible)]="statusDialog" [style]="{ height: '400px', width: '350px' }" header="Cập nhật trạng thái" [modal]="true">
            <div *ngIf="selectedOrder" class="flex flex-col gap-4">
                <div>
                    <label class="block font-bold mb-2">Trạng thái hiện tại</label>
                    <p-tag [severity]="getStatusSeverity(selectedOrder.status)" [value]="getStatusLabel(selectedOrder.status)"></p-tag>
                </div>
                <div>
                    <label class="block font-bold mb-2">Trạng thái mới</label>
                    <p-dropdown 
                        [options]="getAvailableStatuses(selectedOrder.status)" 
                        [(ngModel)]="newStatus" 
                        optionLabel="label" 
                        optionValue="value"
                        placeholder="Chọn trạng thái mới"
                    ></p-dropdown>
                </div>
                <div *ngIf="getAvailableStatuses(selectedOrder.status).length === 0" class="text-orange-600">
                    <i class="pi pi-exclamation-triangle mr-2"></i>
                    Không thể thay đổi trạng thái từ "{{ getStatusLabel(selectedOrder.status) }}"
                </div>
            </div>
            <ng-template #footer>
                <p-button label="Hủy" icon="pi pi-times" text (click)="statusDialog = false" />
                <p-button 
                    label="Cập nhật" 
                    icon="pi pi-check" 
                    (click)="updateOrderStatus()" 
                    [disabled]="!newStatus || getAvailableStatuses(selectedOrder?.status || '').length === 0"
                />
            </ng-template>
        </p-dialog>

        <p-confirmdialog [style]="{ width: '450px' }" />
    `,
    providers: [MessageService, OrderService, ConfirmationService]
})
export class OrderComponent implements OnInit {
    orders = signal<Order[]>([]);
    orderDetails = signal<OrderDetail[]>([]);
    selectedOrder: Order | null = null;
    orderDetailsDialog: boolean = false;
    statusDialog: boolean = false;
    isAdmin: boolean = true; // This should be determined based on user role
    newStatus: string = '';
    
    // Định nghĩa luồng chuyển đổi trạng thái hợp lệ
    private statusTransitions: { [key: string]: string[] } = {
        'PENDING': ['PROCESSING', 'CANCELED'],
        'PROCESSING': ['COMPLETED'],
        'COMPLETED': [], // Không thể chuyển đổi từ COMPLETED
        'CANCELED': []   // Không thể chuyển đổi từ CANCELED
    };

    private allStatuses = [
        { label: 'Chờ xử lý', value: 'PENDING' },
        { label: 'Đang xử lý', value: 'PROCESSING' },
        { label: 'Đã hoàn thành', value: 'COMPLETED' },
        { label: 'Hủy đơn hàng', value: 'CANCELED' }
    ];

    @ViewChild('dt') dt!: Table;

    constructor(
        private orderService: OrderService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadOrders();
    }

    loadOrders() {
        this.orderService.getAllOrders().subscribe({
            next: (data) => {
                this.orders.set(data);
            },
            error: (err) => {
                console.error('Error loading orders:', err);
                this.messageService.add({ 
                    severity: 'error', 
                    summary: 'Lỗi', 
                    detail: 'Không thể tải danh sách đơn hàng' 
                });
            }
        });
    }

    viewOrderDetails(order: Order) {
        this.selectedOrder = order;
        this.orderService.getOrderDetails(order.orderId!).subscribe({
            next: (details) => {
                this.orderDetails.set(details);
                this.orderDetailsDialog = true;
            },
            error: (err) => {
                console.error('Error loading order details:', err);
                this.messageService.add({ 
                    severity: 'error', 
                    summary: 'Lỗi', 
                    detail: 'Không thể tải chi tiết đơn hàng' 
                });
            }
        });
    }

    openStatusDialog(order: Order) {
        this.selectedOrder = order;
        this.newStatus = '';
        this.statusDialog = true;
    }

    // Lấy danh sách trạng thái có thể chuyển đổi từ trạng thái hiện tại
    getAvailableStatuses(currentStatus: string): { label: string, value: string }[] {
        const availableStatusValues = this.statusTransitions[currentStatus] || [];
        return this.allStatuses.filter(status => availableStatusValues.includes(status.value));
    }

    updateOrderStatus() {
        if (!this.selectedOrder || !this.newStatus) {
            this.messageService.add({ 
                severity: 'error', 
                summary: 'Lỗi', 
                detail: 'Vui lòng chọn trạng thái mới' 
            });
            return;
        }

        // Kiểm tra xem có được phép chuyển đổi không
        const allowedStatuses = this.statusTransitions[this.selectedOrder.status!] || [];
        if (!allowedStatuses.includes(this.newStatus)) {
            this.messageService.add({ 
                severity: 'error', 
                summary: 'Lỗi', 
                detail: `Không thể chuyển từ "${this.getStatusLabel(this.selectedOrder.status!)}" sang "${this.getStatusLabel(this.newStatus)}"` 
            });
            return;
        }
    
        const request: UpdateStatusRequest = {
            newStatus: this.newStatus
        };
    
        this.orderService.updateOrderStatus(this.selectedOrder.orderId!, request).subscribe({
            next: (updatedOrder) => {
                this.messageService.add({ 
                    severity: 'success', 
                    summary: 'Thành công', 
                    detail: 'Đã cập nhật trạng thái đơn hàng' 
                });
                this.statusDialog = false;
                this.loadOrders();
            },
            error: (err) => {
                console.error('Error updating order status:', err);
                let errorMessage = 'Không thể cập nhật trạng thái đơn hàng';
                
                // Xử lý các loại lỗi cụ thể từ backend
                if (err.error && err.error.message) {
                    errorMessage = err.error.message;
                } else if (err.status === 400) {
                    errorMessage = 'Dữ liệu không hợp lệ';
                } else if (err.status === 403) {
                    errorMessage = 'Không có quyền thực hiện thao tác này';
                } else if (err.status === 404) {
                    errorMessage = 'Không tìm thấy đơn hàng';
                }
                
                this.messageService.add({ 
                    severity: 'error', 
                    summary: 'Lỗi', 
                    detail: errorMessage 
                });
            }
        });
    }

    cancelOrder(order: Order) {
        this.confirmationService.confirm({
            message: `Bạn có chắc muốn hủy đơn hàng ${order.orderId}?`,
            header: 'Xác nhận hủy đơn hàng',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.orderService.cancelOrder(order.orderId!).subscribe({
                    next: () => {
                        // Update order status locally
                        const updatedOrders = this.orders().map(o => {
                            if (o.orderId === order.orderId) {
                                return { ...o, status: 'CANCELED' };
                            }
                            return o;
                        });
                        this.orders.set(updatedOrders);
                        
                        this.messageService.add({ 
                            severity: 'success', 
                            summary: 'Thành công', 
                            detail: 'Đã hủy đơn hàng' 
                        });
                    },
                    error: (err) => {
                        console.error('Error canceling order:', err);
                        this.messageService.add({ 
                            severity: 'error', 
                            summary: 'Lỗi', 
                            detail: 'Không thể hủy đơn hàng' 
                        });
                    }
                });
            }
        });
    }

    getStatusLabel(status: string): string {
        if (!status) return '';
        
        const statusMap: {[key: string]: string} = {
            'PENDING': 'Chờ xử lý',
            'PROCESSING': 'Đang xử lý',
            'COMPLETED': 'Đã hoàn thành',
            'CANCELED': 'Đã hủy'
        };
        
        return statusMap[status] || status;
    }

    getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' {
        switch (status) {
          case 'COMPLETED':
            return 'success';
          case 'PROCESSING':
            return 'info';
          case 'PENDING':
            return 'warn';
          case 'CANCELED':
            return 'danger';
          default:
            return 'warn';
        }
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}