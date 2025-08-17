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
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Customer, CustomerService } from '../service/customer.service';
import { HttpClient } from '@angular/common/http';

interface Column {
    field: string;
    header: string;
    customExportHeader?: string;
}

interface ExportColumn {
    title: string;
    dataKey: string;
}

@Component({
    selector: 'app-customer',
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
        TextareaModule,
        DropdownModule,
        InputNumberModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule
    ],
    template: `
        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button label="Thêm mới" icon="pi pi-plus" severity="secondary" class="mr-2" (onClick)="openNew()" />
                <p-button severity="secondary" label="Xóa" icon="pi pi-trash" outlined (onClick)="deleteSelectedCustomers()" [disabled]="!selectedCustomers || !selectedCustomers.length" />
            </ng-template>
            <ng-template #end>
                <p-button label="Xuất CSV" icon="pi pi-upload" severity="secondary" (onClick)="exportCSV()" />
            </ng-template>
        </p-toolbar>

        <p-table
            #dt
            [value]="customers()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['fullName', 'email']"
            [tableStyle]="{ 'min-width': '50rem' }"
            [(selection)]="selectedCustomers"
            [rowHover]="true"
            dataKey="userId"
            [lazy]="true"
            (onLazyLoad)="loadCustomers($event)"
            [totalRecords]="totalRecords"
        >
            <ng-template #caption>
                <div class="flex items-center justify-between">
                    <h5 class="m-0">Quản lý khách hàng</h5>
                    <p-iconfield>
                        <p-inputicon styleClass="pi pi-search" />
                        <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Tìm kiếm..." />
                    </p-iconfield>
                </div>
            </ng-template>
            <ng-template #header>
                <tr>
                    <th style="width: 3rem"><p-tableHeaderCheckbox /></th>
                    <th>Mã khách hàng</th>
                    <th>Họ và tên</th>
                    <th>Email</th>
                    <th>Số điện thoại</th>
                    <th>Giới tính</th>
                    <th>Ngày sinh</th>
                    <th>Hình ảnh</th>
                    <th>Vai trò</th>
                    <th style="min-width: 8rem"></th>
                </tr>
            </ng-template>
            <ng-template #body let-customer>
                <tr>
                    <td style="width: 3rem"><p-tableCheckbox [value]="customer" /></td>
                    <td>{{ customer.userId }}</td>
                    <td>{{ customer.fullName }}</td>
                    <td>{{ customer.email }}</td>
                    <td>{{ customer.phone }}</td>
                    <td>{{ customer.gender }}</td>
                    <td>{{ customer.dob }}</td>
                    <td>
                        <img [src]="customer.avatarUrl || 'assets/placeholder.jpg'" [alt]="customer.fullName" style="width: 64px" class="rounded" *ngIf="customer.avatarUrl" />
                    </td>
                    <td>{{ customer.role }}</td>
                    <td>
                        <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" (click)="editCustomer(customer)" />
                        <p-button icon="pi pi-trash" severity="danger" [rounded]="true" [outlined]="true" (click)="deleteCustomer(customer)" />
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <p-dialog [(visible)]="customerDialog" [style]="{ width: '450px' }" header="Chi tiết khách hàng" [modal]="true">
            <ng-template #content>
                <div class="flex flex-col gap-6">
                    <div>
                        <label class="block font-bold mb-3">Họ và tên</label>
                        <input pInputText [(ngModel)]="customer.fullName" required />
                        <small class="text-red-500" *ngIf="submitted && !customer.fullName">Họ tên là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Email</label>
                        <input pInputText [(ngModel)]="customer.email" required />
                        <small class="text-red-500" *ngIf="submitted && !customer.email">Email là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Password</label>
                        <input pInputText [(ngModel)]="customer.password" required />
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Giới tính</label>
                        <input pInputText [(ngModel)]="customer.gender" required />
                        <small class="text-red-500" *ngIf="submitted && !customer.gender">Giới tính là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Số điện thoại</label>
                        <p-inputnumber [(ngModel)]="customer.phone" />
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Ngày sinh</label>
                        <input pInputText type="date" [(ngModel)]="customer.dob" />
                    </div>
                    
                    <div>
                        <label class="block font-bold mb-3">Hình ảnh</label>
                        <input type="file" (change)="onFileChange($event)" />
                    </div>
                </div>
            </ng-template>
            <ng-template #footer>
                <p-button label="Hủy" icon="pi pi-times" text (click)="hideDialog()" />
                <p-button label="Lưu" icon="pi pi-check" (click)="saveCustomer()" />
            </ng-template>
        </p-dialog>

        <p-confirmdialog [style]="{ width: '450px' }" />
    `,
    providers: [MessageService, CustomerService, ConfirmationService]
})
export class CustomerComponent implements OnInit {
    customerDialog: boolean = false;
    customers = signal<Customer[]>([]);
    customer: Customer = {};
    selectedCustomers: Customer[] = [];
    submitted: boolean = false;
    totalRecords: number = 0;
    avatarFile?: File;

    @ViewChild('dt') dt!: Table;

    constructor(
        private http: HttpClient,
        private customerService: CustomerService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadCustomers({ first: 0, rows: 10 });
    }

    loadCustomers(event: any) {
        const page = event.first / event.rows;
        const size = event.rows;
        const sort = event.sortField ? `${event.sortField},${event.sortOrder === 1 ? 'ASC' : 'DESC'}` : 'userId,DESC';

        this.customerService.searchCustomers('', page, size, sort).subscribe({
            next: (response) => {
                this.customers.set(response.customers);
                this.totalRecords = response.total;
            },
            error: (err) => {
                console.error('Error loading customers:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải khách hàng' });
            }
        });
    }

    onFileChange(event: any) {
        this.avatarFile = event.target.files[0];
    }

    openNew() {
        this.customer = {};
        this.submitted = false;
        this.customerDialog = true;
        this.avatarFile = undefined;
    }

    editCustomer(customer: Customer) {
        this.customer = { ...customer };
        this.customerDialog = true;
        this.avatarFile = undefined;
    }

    saveCustomer() {
        this.submitted = true;
        if (!this.customer.fullName?.trim() || !this.customer.email) return;

        const saveObservable = this.customer.userId
            ? this.customerService.updateCustomer(this.customer.email!, this.customer, this.avatarFile)
            : this.customerService.createCustomer(this.customer, this.avatarFile);

        saveObservable.subscribe({
            next: (updatedCustomer) => {
                this.messageService.add({ severity: 'success', summary: 'Thành công', detail: this.customer.userId ? 'Đã cập nhật khách hàng' : 'Đã tạo khách hàng' });
                this.loadCustomers({ first: 0, rows: 10 });
                this.hideDialog();
            },
            error: (err) => {
                console.error('Error saving customer:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể lưu khách hàng' });
            }
        });
    }

    deleteCustomer(customer: Customer) {
        this.confirmationService.confirm({
            message: `Bạn có chắc muốn xóa ${customer.fullName}?`,
            header: 'Xác nhận',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.customerService.deleteCustomer(customer.email!).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã xóa khách hàng' });
                        this.loadCustomers({ first: 0, rows: 10 });
                    },
                    error: () => {
                        this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể xóa khách hàng' });
                    }
                });
            }
        });
    }

    deleteSelectedCustomers() {
        // Implement if needed
    }

    exportCSV() {
        this.dt.exportCSV();
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    hideDialog() {
        this.customerDialog = false;
        this.submitted = false;
    }
}