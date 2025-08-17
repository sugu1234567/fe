import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { RatingModule } from 'primeng/rating';
import { TabViewModule } from 'primeng/tabview';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { BreadcrumbComponent } from '../../../home-layout/breadcrumd/breadcrumb.component';
import { Product, ProductService } from '../../../../service/product.service';
import { CartService } from '../../../../service/cart.service';
import { Review, ReviewService } from '../../../../service/review.service';

interface BreadcrumbItem {
  label: string;
  url?: string;
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    RatingModule,
    TabViewModule,
    ButtonModule,
    ToastModule,
    HeaderComponent,
    FooterComponent,
    BreadcrumbComponent,
    RouterModule
  ],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss'],
  providers: [ProductService, CartService, ReviewService, MessageService]
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  relatedProducts: Product[] = [];
  breadcrumbItems: BreadcrumbItem[] = [];
  selectedImage: string | null = null;
  quantity: number = 1;
  isFavorite: boolean = false;
  activeTabIndex: number = 0;
  
  // Đánh giá sản phẩm
  reviews: Review[] = [];
  
  private subscriptions: Subscription = new Subscription();

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private reviewService: ReviewService,
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.subscriptions.add(
      this.route.paramMap.subscribe(params => {
        const productId = params.get('id');
        if (!productId) {
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không tìm thấy ID sản phẩm.'
          });
          return;
        }
        this.loadProduct(productId);
        this.loadReviews(productId);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadProduct(productId: string): void {
    this.subscriptions.add(
      this.productService.getProductById(productId).subscribe({
        next: (productData) => {
          console.log('Dữ liệu sản phẩm từ API:', productData);
          if (!productData || !productData.productId) {
            this.messageService.add({
              severity: 'error',
              summary: 'Lỗi',
              detail: 'Sản phẩm không tồn tại.'
            });
            this.product = null;
            return;
          }

          this.product = {
            ...productData,
            // Thêm các thuộc tính nếu cần
            rating: productData.rating || 4,
            stock: productData.stock || 100
          };

          this.selectedImage = this.product.imageUrls?.[0] || null;
          this.setupBreadcrumbs();
          this.loadRelatedProducts();
        },
        error: (err) => {
          console.error('Error loading product:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không thể tải thông tin sản phẩm. Vui lòng thử lại.'
          });
          this.product = null;
        }
      })
    );
  }

  // Tải đánh giá cho sản phẩm
  loadReviews(productId: string): void {
    this.subscriptions.add(
      this.reviewService.getReviewByProduct(productId).subscribe({
        next: (reviewData) => {
          // Chú ý: API có thể trả về một đánh giá đơn hoặc một mảng
          if (reviewData) {
            this.reviews = Array.isArray(reviewData) ? reviewData : [reviewData];
          } else {
            this.reviews = [];
          }
          console.log('Đánh giá sản phẩm:', this.reviews);
        },
        error: (err) => {
          console.error('Lỗi khi tải đánh giá:', err);
          this.reviews = [];
        }
      })
    );
  }

  setupBreadcrumbs(): void {
    if (this.product && this.product.categoryName && this.product.categoryId) {
      this.breadcrumbItems = [
        { label: 'Trang chủ', url: '/' },
        { label: this.product.categoryName, url: `/category/${this.product.categoryId}` },
        { label: this.product.name || '' }
      ];
    } else {
      this.breadcrumbItems = [{ label: 'Trang chủ', url: '/' }, { label: this.product?.name || 'Sản phẩm' }];
    }
  }

  loadRelatedProducts(): void {
    if (this.product?.categoryId) {
      this.subscriptions.add(
        this.productService.getProducts(0, 4, 'name,asc').subscribe({
          next: (data) => {
            this.relatedProducts = data.products
              .filter(p => p.productId !== this.product?.productId && p.productId)
              .slice(0, 4) || [];
          },
          error: (err) => {
            console.error('Error loading related products:', err);
          }
        })
      );
    }
  }

  selectImage(image: string): void {
    this.selectedImage = image;
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < (this.product.stock || 99)) {
      this.quantity++;
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Cảnh báo',
        detail: 'Số lượng vượt quá tồn kho.'
      });
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    console.log('Thêm vào giỏ hàng:', this.product, this.quantity);
    if (!this.product || this.product.stock === 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Sản phẩm hiện không có sẵn.'
      });
      return;
    }
  
    this.cartService.addToCart({
      productId: this.product.productId!,
      quantity: this.quantity,
    }).subscribe({
      next: (response) => {
        console.log('Thêm vào giỏ hàng thành công:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: `Đã thêm ${this.quantity} ${this.product!.name} vào giỏ hàng`
        });
      },
      error: (error) => {
        console.error('Lỗi khi thêm vào giỏ hàng:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại sau.'
        });
      }
    });
  }

  toggleFavorite(): void {
    this.isFavorite = !this.isFavorite;

    if (this.isFavorite && this.product) {
      this.messageService.add({
        severity: 'info',
        summary: 'Yêu thích',
        detail: `Đã thêm ${this.product.name} vào danh sách yêu thích`
      });
    }
  }

  calculateDiscount(currentPrice: number, originalPrice?: number): number {
    if (!originalPrice || originalPrice <= currentPrice || !currentPrice) return 0;
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  }
  
  formatCurrency(amount?: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  }
  
  getReviewCount(): number {
    return this.reviews.length;
  }

  getAverageRating(): number {
    if (this.reviews.length === 0) return 0;
    const sum = this.reviews.reduce((total, review) => total + (review.rating || 0), 0);
    return sum / this.reviews.length;
  }
}