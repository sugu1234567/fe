import { Component, OnInit } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { Router, RouterModule } from '@angular/router';
import { Product, ProductService } from '../../../../service/product.service';
import { RippleModule } from 'primeng/ripple';
import { BadgeModule } from 'primeng/badge';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    RouterModule,
    RippleModule,
    BadgeModule,
    SkeletonModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  totalProducts: number = 0;
  loading: boolean = true;
  page: number = 0;
  size: number = 12; // Tăng số lượng hiển thị trên mỗi trang
  totalPages: number = 0;

  constructor(
    private productService: ProductService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getProducts(this.page, this.size).subscribe({
      next: (data) => {
        this.products = data.products;
        this.totalProducts = data.total;
        this.totalPages = Math.ceil(this.totalProducts / this.size);
        this.loading = false;
      },
      error: (error) => {
        console.error('Có lỗi khi lấy danh sách sản phẩm', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.'
        });
        this.loading = false;
      }
    });
  }

  loadPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.page = page;
      this.loadProducts();
      // Cuộn lên đầu trang khi chuyển trang
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  viewProductDetail(productId: string | undefined): void {
    if (productId) {
      this.router.navigate(['/product-detail', productId]);
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Cảnh báo',
        detail: 'Không tìm thấy thông tin sản phẩm'
      });
    }
  }

  addToCart(event: Event, productId: string | undefined): void {
    event.stopPropagation();

    if (productId) {
      this.messageService.add({
        severity: 'success',
        summary: 'Thành công',
        detail: 'Đã thêm sản phẩm vào giỏ hàng'
      });
      this.router.navigate(['/product-detail', productId]);
    }
  }

  get pagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  formatCurrency(price: number | undefined): string {
    // Handle undefined price by providing a default value (0)
    const safePrice = price ?? 0;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(safePrice);
  }
}