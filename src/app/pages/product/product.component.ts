import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { RatingModule } from 'primeng/rating';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { FileUploadModule } from 'primeng/fileupload';
import { Product, ProductService } from '../service/product.service';
import { Category, CategoryService } from '../service/category.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-crud',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        FormsModule,
        ButtonModule,
        RippleModule,
        ToastModule,
        ToolbarModule,
        RatingModule,
        InputTextModule,
        TextareaModule,
        DropdownModule,
        RadioButtonModule,
        InputNumberModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        FileUploadModule
    ],
    template: `
        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button label="Thêm mới" icon="pi pi-plus" severity="secondary" class="mr-2" (onClick)="openNew()" />
                <p-button severity="secondary" label="Xóa" icon="pi pi-trash" outlined (onClick)="deleteSelectedProducts()" [disabled]="!selectedProducts || !selectedProducts.length" />
            </ng-template>
        </p-toolbar>

        <p-table
            #dt
            [value]="products()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['productId', 'name', 'price', 'categoryName', 'stock']"
            [tableStyle]="{ 'min-width': '75rem' }"
            [(selection)]="selectedProducts"
            [rowHover]="true"
            dataKey="id"
            [lazy]="true"
            (onLazyLoad)="loadProducts($event)"
            [totalRecords]="totalRecords"
        >
            <ng-template #caption>
                <div class="flex items-center justify-between">
                    <h5 class="m-0">Quản lý sản phẩm</h5>
                    <p-iconfield>
                        <p-inputicon styleClass="pi pi-search" />
                        <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Tìm kiếm..." />
                    </p-iconfield>
                </div>
            </ng-template>
            <ng-template #header>
                <tr>
                    <th style="width: 3rem"><p-tableCheckbox [value]="product"/></th>
                    <th>productId</th>
                    <th class = "name">Tên</th>
                    <th>Hình ảnh</th>
                    <th pSortableColumn="price">Giá <p-sortIcon field="price"></p-sortIcon></th>
                    <th>Danh mục</th>
                    <th pSortableColumn="stock">Số Lượng <p-sortIcon field="price"></p-sortIcon></th>
                    <th>Trạng thái</th>
                    <th style="min-width: 12rem"></th>
                </tr>
            </ng-template>
            <ng-template #body let-product>
                <tr>
                    <td style="width: 3rem"><p-tableCheckbox [value]="product" /></td>
                    <td>{{ product.productId }}</td>
                    <td>{{ product.name }}</td>
                    <td>
                        <img [src]="product.imageUrls?.[0] || 'assets/placeholder.jpg'" [alt]="product.name" style="width: 64px" class="rounded" />
                    </td>
                    <td>{{ product.price | currency: 'VND' }}</td>
                    <td>{{ product.categoryName }}</td>
                    <td>{{ product.stock }}</td>
                    <td>{{ product.deleted }}</td>
                    <td>
                        <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" (click)="editProduct(product)" />
                        <p-button icon="pi pi-trash" severity="danger" [rounded]="true" [outlined]="true" (click)="deleteProduct(product)" />
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <p-dialog [(visible)]="productDialog" [style]="{ width: '450px' }" header="Chi tiết sản phẩm" [modal]="true">
            <ng-template #content>
                <div class="flex flex-col gap-6">
                    <div>
                        <label class="block font-bold mb-3">Tên sản phẩm</label>
                        <input pInputText [(ngModel)]="product.name" required />
                        <small class="text-red-500" *ngIf="submitted && !product.name">Tên là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Mô tả</label>
                        <textarea pTextarea [(ngModel)]="product.description" rows="3"></textarea>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Danh mục</label>
                        <p-dropdown 
                            [options]="categories()" 
                            [(ngModel)]="product.categoryId" 
                            optionLabel="name" 
                            optionValue="categoryId" 
                            placeholder="Chọn danh mục" 
                        />
                        <small class="text-red-500" *ngIf="submitted && !product.categoryName">Danh mục là bắt buộc</small>
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Giá</label>
                        <p-inputnumber [(ngModel)]="product.price" mode="currency" currency="VND" locale="vi-VN" />
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Số lượng</label>
                        <p-inputnumber [(ngModel)]="product.stock" />
                    </div>
                    <div>
                        <label class="block font-bold mb-3">Hình ảnh</label>
                        <div class="card flex justify-content-center">
                            <p-toast />
                            <p-fileUpload 
                                name="images[]" 
                                [url]="uploadUrl" 
                                (onSelect)="onFileSelect($event)" 
                                [multiple]="true" 
                                accept="image/*" 
                                maxFileSize="1000000" 
                                [auto]="false" 
                                chooseLabel="Chọn hình ảnh" 
                                uploadLabel="Tải lên" 
                                cancelLabel="Hủy">
                                <ng-template pTemplate="content">
                                    <ul *ngIf="uploadedFiles.length">
                                        <li *ngFor="let file of uploadedFiles">
                                            {{ file.name }} - {{ file.size }} bytes
                                        </li>
                                    </ul>
                                </ng-template>
                            </p-fileUpload>
                        </div>
                    </div>
                </div>
            </ng-template>
            <ng-template #footer>
                <p-button label="Hủy" icon="pi pi-times" text (click)="hideDialog()" />
                <p-button label="Lưu" icon="pi pi-check" (click)="saveProduct()" />
            </ng-template>
        </p-dialog>

        <p-confirmdialog [style]="{ width: '450px' }" />
    `,
    providers: [MessageService, ProductService, CategoryService, ConfirmationService]
})
export class CrudComponent implements OnInit {
    productDialog: boolean = false;
    products = signal<Product[]>([]);
    product: Product = { name: '', price: 0 };
    selectedProducts: Product[] = [];
    submitted: boolean = false;
    totalRecords: number = 0;
    uploadUrl: string = '';
    uploadedFiles: File[] = []; // Lưu danh sách file đã chọn dưới dạng mảng
    categories = signal<Category[]>([]);

    @ViewChild('dt') dt!: Table;

    constructor(
        private http: HttpClient,
        private productService: ProductService,
        private categoryService: CategoryService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadProducts({ first: 0, rows: 10 });
        this.loadCategories();
    }

    loadProducts(event: any) {
        const page = event.first / event.rows;
        const size = event.rows;
        const sort = event.sortField ? `${event.sortField},${event.sortOrder === 1 ? 'ASC' : 'DESC'}` : 'name,ASC';

        this.productService.getProducts(page, size, sort).subscribe({
            next: (response) => {
                this.products.set(response.products);
                this.totalRecords = response.total;
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải sản phẩm' })
        });
    }

    loadCategories() {
        this.categoryService.getCategoriesSmall().subscribe({
            next: (data) => {
                this.categories.set(data); // Cập nhật danh sách danh mục
            },
            error: (err) => {
                console.error('Error loading categories:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải danh mục' });
            }
        });
    }

    onFileSelect(event: any) {
        // Chuyển FileList thành mảng
        this.uploadedFiles = Array.from(event.files); // Chuyển FileList thành mảng
        this.messageService.add({ severity: 'info', summary: 'File Selected', detail: `${this.uploadedFiles.length} file(s) selected` });
    }

    openNew() {
        this.product = { name: '', price: 0 };
        this.submitted = false;
        this.productDialog = true;
        this.uploadedFiles = []; // Reset files
    }

    editProduct(product: Product) {
        this.product = { ...product };
        this.productDialog = true;
        this.uploadedFiles = []; // Reset files
    }

    saveProduct() {
        this.submitted = true;
        if (!this.product.name?.trim() || !this.product.categoryId) return;

        const formData = new FormData();
        const request = {
            name: this.product.name,
            description: this.product.description,
            price: this.product.price,
            categoryId: this.product.categoryId,
            stock: this.product.stock
        };

        formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));
        this.uploadedFiles.forEach(file => formData.append('images', file));

        const url = this.product.productId 
            ? `${environment.apiUrl}/api/v1/products/${this.product.productId}`
            : `${environment.apiUrl}/api/v1/products`;

        const method = this.product.productId ? 'put' : 'post';

        this.http[method](url, formData).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Thành công', detail: this.product.productId ? 'Đã cập nhật sản phẩm' : 'Đã tạo sản phẩm' });
                this.loadProducts({ first: 0, rows: 10 });
                this.hideDialog();
                this.uploadedFiles = []; // Reset sau khi upload thành công
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể lưu sản phẩm' })
        });
    }

    deleteProduct(product: Product) {
        this.confirmationService.confirm({
            message: `Bạn có chắc muốn xóa ${product.name}?`,
            header: 'Xác nhận',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.http.delete(`${environment.apiUrl}/api/v1/products/${product.productId}`).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã xóa sản phẩm' });
                        this.loadProducts({ first: 0, rows: 10 });
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể xóa sản phẩm' })
                });
            }
        });
    }

    deleteSelectedProducts() {
        // Implement if needed
    }

    exportCSV() {
        this.dt.exportCSV();
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    hideDialog() {
        this.productDialog = false;
        this.submitted = false;
        this.uploadedFiles = []; 
    }
}