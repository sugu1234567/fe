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
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { Category, CategoryService } from '../service/category.service';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-category',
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
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        DropdownModule
    ],
    template: `
        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button label="Thêm mới" icon="pi pi-plus" severity="secondary" class="mr-2" (onClick)="openNew()" />
                <p-button severity="secondary" label="Xóa" icon="pi pi-trash" outlined (onClick)="deleteSelectedCategories()" [disabled]="!selectedCategories || !selectedCategories.length" />
            </ng-template>
            
        </p-toolbar>

        <p-table
            #dt
            [value]="categories()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['name']"
            [tableStyle]="{ 'min-width': '50rem' }"
            [(selection)]="selectedCategories"
            [rowHover]="true"
            dataKey="categoryId"
            [lazy]="true"
            (onLazyLoad)="loadCategories($event)"
            [totalRecords]="totalRecords"
        >
            <ng-template #caption>
                <div class="flex items-center justify-between">
                    <h5 class="m-0">Quản lý danh mục</h5>
                    <p-iconfield>
                        <p-inputicon styleClass="pi pi-search" />
                        <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Tìm kiếm..." />
                    </p-iconfield>
                </div>
            </ng-template>
            <ng-template #header>
                <tr>
                    <th style="width: 3rem"><p-tableHeaderCheckbox /></th>
                    <th>Category Id</th>
                    <th>Tên</th>
                    <th>Mô tả</th>
                    <th style="min-width: 8rem"></th>
                </tr>
            </ng-template>
            <ng-template #body let-category>
                <tr>
                    <td style="width: 3rem"><p-tableCheckbox [value]="category" /></td>
                    <td>{{ category.categoryId }}</td>
                    <td>{{ category.name }}</td>
                    <td>{{ category.description || 'Chưa có mô tả' }}</td>
                    <td>
                        <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" (click)="editCategory(category)" />
                        <p-button icon="pi pi-trash" severity="danger" [rounded]="true" [outlined]="true" (click)="deleteCategory(category)" />
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <p-dialog [(visible)]="categoryDialog" [style]="{ width: '450px' }" header="Chi tiết danh mục" [modal]="true">
            <ng-template #content>
                <div class="flex flex-col gap-6">
                    <div>
                        <label class="block font-bold mb-3">Tên danh mục</label>
                        <input pInputText [(ngModel)]="category.name" required />
                        <small class="text-red-500" *ngIf="submitted && !category.name">Tên là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Mô tả</label>
                        <textarea pTextarea [(ngModel)]="category.description" rows="3"></textarea>
                    </div>
                </div>
            </ng-template>
            <ng-template #footer>
                <p-button label="Hủy" icon="pi pi-times" text (click)="hideDialog()" />
                <p-button label="Lưu" icon="pi pi-check" (click)="saveCategory()" />
            </ng-template>
        </p-dialog>

        <p-confirmdialog [style]="{ width: '450px' }" />
    `,
    providers: [MessageService, CategoryService, ConfirmationService]
})
export class CategoryComponent implements OnInit {
    categoryDialog: boolean = false;
    categories = signal<Category[]>([]);
    category: Category = { name: '' };
    selectedCategories: Category[] = [];
    submitted: boolean = false;
    totalRecords: number = 0;

    @ViewChild('dt') dt!: Table;

    constructor(
        private categoryService: CategoryService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadCategories({ first: 0, rows: 10 });
    }

    loadCategories(event: any) {
        const page = event.first / event.rows;
        const size = event.rows;
        const sort = event.sortField ? `${event.sortField},${event.sortOrder === 1 ? 'ASC' : 'DESC'}` : 'name,ASC';

        this.categoryService.getCategories(page, size, sort).subscribe({
            next: (response) => {
                console.log('API Response:', response);
                this.categories.set(response.categories);
                this.totalRecords = response.total;
            },
            error: (err) => {
                console.error('Error loading categories:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải danh mục' });
            }
        });
    }

    openNew() {
        this.category = { name: '' };
        this.submitted = false;
        this.categoryDialog = true;
    }

    editCategory(category: Category) {
        this.category = { ...category };
        this.categoryDialog = true;
    }

    saveCategory() {
        this.submitted = true;
        if (!this.category.name?.trim()) return;
    
        const saveObservable = this.category.categoryId
            ? this.categoryService.updateCategory(this.category.name, this.category)
            : this.categoryService.createCategory(this.category);
    
        saveObservable.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Thành công', detail: this.category.categoryId ? 'Đã cập nhật danh mục' : 'Đã tạo danh mục' });
                this.loadCategories({ first: 0, rows: 10 });
                this.hideDialog();
            },
            error: (err) => {
                console.error('Error saving category:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể lưu danh mục' });
            }
        });
    }

    deleteCategory(category: Category) {
        this.confirmationService.confirm({
            message: `Bạn có chắc muốn xóa ${category.name}?`,
            header: 'Xác nhận',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.categoryService.deleteCategory(category.name!).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã xóa danh mục' });
                        this.loadCategories({ first: 0, rows: 10 });
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể xóa danh mục' })
                });
            }
        });
    }

    deleteSelectedCategories() {
        // Implement if needed
    }

    exportCSV() {
        this.dt.exportCSV();
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    hideDialog() {
        this.categoryDialog = false;
        this.submitted = false;
    }
}