import { ReviewRequest } from './../service/review.service';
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
import { RatingModule } from 'primeng/rating';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Review, ReviewService, UpdateReviewRequest } from '../service/review.service';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
    selector: 'app-review-management',
    standalone: true,
    imports: [
        CommonModule, TableModule, FormsModule, ButtonModule, RippleModule, ToastModule,
        ToolbarModule, InputTextModule, DialogModule, TagModule, InputIconModule,
        IconFieldModule, ConfirmDialogModule,RatingModule,InputNumberModule
    ],
    template: `
        <p-toast></p-toast>

        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <h2>Quản lý đánh giá</h2>
            </ng-template>
            
        </p-toolbar>

        <p-table
            #dt
            [value]="reviews()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['reviewId', 'fullName', 'productId']"
            [tableStyle]="{ 'min-width': '80rem' }"
            [rowHover]="true"
            dataKey="reviewId"
        >
            <ng-template #header>
                <tr>
                    <th>Mã đánh giá</th>
                    <th>Tên người dùng</th>
                    <th>Sản phẩm</th>
                    <th pSortableColumn="rating">Đánh giá  <p-sortIcon field="rating"></p-sortIcon></th>
                    <th>Bình luận</th>
                    <th pSortableColumn="createdAt">Ngày tạo <p-sortIcon field="createdAt"></p-sortIcon></th>
                    <th style="min-width: 12rem"></th>
                </tr>
            </ng-template>
            <ng-template #body let-review>
                <tr>
                    <td>{{ review.reviewId }}</td>
                    <td>{{ review.fullName }}</td>
                    <td>{{ review.productName }}</td>
                    <td>
                        <p-rating [ngModel]="review.rating" [readonly]="true" [stars]="5" ></p-rating>
                    </td>                    <td>{{ review.comment || 'Không có' }}</td>

                    <td>{{ review.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                    <td>
                        <p-button icon="pi pi-eye" class="mr-2" [rounded]="true" [outlined]="true" (click)="viewReviewDetails(review)" />
                        <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" (click)="openUpdateDialog(review)" />
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <!-- Review Details Dialog -->
        <p-dialog [(visible)]="reviewDialog" [style]="{ width: '650px' }" header="Chi tiết đánh giá" [modal]="true">
            <div *ngIf="selectedReview">
                <div class="mb-4">
                    <h3>Thông tin đánh giá</h3>
                    <div><strong>Mã đánh giá:</strong> {{ selectedReview.reviewId }}</div>
                    <div><strong>Tên người dùng:</strong> {{ selectedReview.fullName }}</div>
                    <div><strong>Sản phẩm:</strong> {{ selectedReview.productName }}</div>
                    <div><strong>Đánh giá (sao):</strong> {{ selectedReview.rating }}</div>
                    <div><strong>Bình luận:</strong> {{ selectedReview.comment || 'Không có' }}</div>
                    <div><strong>Ngày tạo:</strong> {{ selectedReview.createdAt | date: 'dd/MM/yyyy HH:mm' }}</div>
                </div>
            </div>
        </p-dialog>

        <!-- Update Review Dialog -->
        <p-dialog [(visible)]="updateDialog" [style]="{ width: '400px' }" header="Cập nhật đánh giá" [modal]="true">
            <div *ngIf="selectedReview" class="flex flex-col gap-4">
                <div>
                    <label class="block font-bold mb-2">Đánh giá (sao)</label>
                    <input pInputText type="number" [(ngModel)]="newRating" min="1" max="5" />
                </div>
                <div>
                    <label class="block font-bold mb-2">Bình luận</label>
                    <textarea pInputTextarea [(ngModel)]="newComment" rows="4" cols="30"></textarea>
                </div>
            </div>
            <ng-template #footer>
                <p-button label="Hủy" icon="pi pi-times" text (click)="updateDialog = false" />
                <p-button label="Cập nhật" icon="pi pi-check" (click)="updateReview()" />
            </ng-template>
        </p-dialog>

        <p-confirmdialog [style]="{ width: '450px' }" />
    `,
    providers: [MessageService, ReviewService, ConfirmationService]
})
export class ReviewComponent implements OnInit {
    reviews = signal<Review[]>([]);
    selectedReview: Review | null = null;
    reviewDialog: boolean = false;
    updateDialog: boolean = false;
    newRating: number = 0;
    newComment: string = '';

    @ViewChild('dt') dt!: Table;

    constructor(
        private reviewService: ReviewService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit() {
        this.loadReviews();
    }

    loadReviews() {
        this.reviewService.getAllReviews().subscribe({
            next: (data) => {
                this.reviews.set(data);
            },
            error: (err) => {
                console.error('Error loading reviews:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải danh sách đánh giá' });
            }
        });
    }

    viewReviewDetails(review: Review) {
        this.selectedReview = review;
        this.reviewDialog = true;
    }

    openUpdateDialog(review: Review) {
        this.selectedReview = { ...review }; // Clone to avoid direct modification
        this.newRating = review.rating || 0;
        this.newComment = review.comment || '';
        this.updateDialog = true;
    }

    updateReview() {
        if (!this.selectedReview?.reviewId) {
            this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Mã đánh giá không hợp lệ' });
            return;
        }

        const request: UpdateReviewRequest = {
            rating: this.newRating,
            comment: this.newComment
        };

        this.reviewService.updateReview(this.selectedReview.reviewId, request).subscribe({
            next: (updatedReview) => {
                const updatedReviews = this.reviews().map(r => 
                    r.reviewId === updatedReview.reviewId ? updatedReview : r
                );
                this.reviews.set(updatedReviews);
                this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đánh giá đã được cập nhật' });
                this.updateDialog = false;
            },
            error: (err) => {
                console.error('Error updating review:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể cập nhật đánh giá' });
            }
        });
    }

    confirmDeleteReview(review: Review) {
        this.confirmationService.confirm({
            message: `Bạn có chắc muốn xóa đánh giá của ${review.fullName}?`,
            header: 'Xác nhận xóa đánh giá',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.deleteReview(review);
            }
        });
    }

    deleteReview(review: Review) {
        if (!review.reviewId) return;

        this.reviewService.deleteReview(review.reviewId).subscribe({
            next: () => {
                const updatedReviews = this.reviews().filter(r => r.reviewId !== review.reviewId);
                this.reviews.set(updatedReviews);
                this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đánh giá đã được xóa' });
            },
            error: (err) => {
                console.error('Error deleting review:', err);
                this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể xóa đánh giá' });
            }
        });
    }

    exportCSV() {
        this.dt.exportCSV();
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}