import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

// PrimeNG Modules
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { SliderModule } from 'primeng/slider';
import { ToastModule } from 'primeng/toast';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { RatingModule } from 'primeng/rating';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { CarouselModule } from 'primeng/carousel';
import { SkeletonModule } from 'primeng/skeleton';
import { Category, CategoryService } from '../../../../service/category.service';
import { Product, ProductService } from '../../../../service/product.service';
import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { ProductFilterComponent } from '../filter/filter.component';

@Component({
  selector: 'app-product-category',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    ButtonModule,
    CardModule,
    DataViewModule,
    DropdownModule,
    InputTextModule,
    PaginatorModule,
    SliderModule,
    ToastModule,
    InputNumberModule,
    DialogModule,
    DividerModule,
    RatingModule,
    TagModule,
    CarouselModule,
    SkeletonModule,
    HeaderComponent,
    FooterComponent,
    ProductFilterComponent
  ],
  providers: [MessageService],
  templateUrl: './product-category.component.html',
  styleUrl: './product-category.component.scss'
})
export class ProductCategoryComponent implements OnInit {
  // Categories
  categories: Category[] = [];
  selectedCategory: Category | null = null;
  loadingCategories: boolean = true;

  // Products
  products: Product[] = [];
  filteredProducts: Map<string, Product[]> = new Map();
  totalProducts: number = 0;
  first: number = 0;
  rows: number = 12;
  loading: boolean = true;
  
  // Filters
  nameFilter: string = '';
  minPriceFilter: number | null = null;
  maxPriceFilter: number | null = null;
  ratingFilter: number | null = null;
  categoryNameFilter: string = '';
  filterVisible: boolean = false;

  // Product Dialog
  selectedProduct: Product | null = null;
  productDialog: boolean = false;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private messageService: MessageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Xử lý sự kiện từ component filter
  onFilterChange(filters: any) {
    this.nameFilter = filters.name || '';
    this.categoryNameFilter = filters.categoryName || '';
    this.minPriceFilter = filters.minPrice;
    this.ratingFilter = filters.rating;
    
    this.applyFilters();
  }

  loadCategories() {
    this.loadingCategories = true;
    this.categoryService.getCategories().subscribe(
      (response) => {
        this.categories = response.categories;
        this.loadingCategories = false;
        this.loadAllProducts();
      },
      (error) => {
        console.error('Error loading categories:', error);
        this.loadingCategories = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải danh mục sản phẩm'
        });
      }
    );
  }

  loadAllProducts() {
    this.loading = true;
    this.productService.getProducts(0, 100).subscribe(
      (response) => {
        this.products = response.products;
        this.groupProductsByCategory();
        this.loading = false;
      },
      (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải sản phẩm'
        });
      }
    );
  }

  // Tìm kiếm sản phẩm với bộ lọc mới
  searchProducts() {
    this.loading = true;
    
    // Chỉ gọi API nếu có ít nhất một bộ lọc được áp dụng
    const hasActiveFilters = this.nameFilter || this.categoryNameFilter || 
                           this.minPriceFilter !== null || this.ratingFilter !== null;
    
    if (!hasActiveFilters) {
      this.loadAllProducts();
      return;
    }
    
    this.productService.searchProducts(
      this.nameFilter,
      this.categoryNameFilter,
      this.minPriceFilter || undefined,
      this.ratingFilter || undefined,
      0,
      100
    ).subscribe(
      (response) => {
        this.products = response.products;
        
        if (this.products.length === 0) {
          this.messageService.add({
            severity: 'info',
            summary: 'Thông báo',
            detail: 'Không tìm thấy sản phẩm phù hợp với bộ lọc'
          });
        }
        
        this.groupProductsByCategory();
        this.loading = false;
      },
      (error) => {
        console.error('Error searching products:', error);
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tìm kiếm sản phẩm'
        });
      }
    );
  }

  groupProductsByCategory() {
    this.filteredProducts.clear();
    
    // Tạo Map để lưu trữ sản phẩm theo danh mục
    this.categories.forEach(category => {
      if (category.categoryId) {
        this.filteredProducts.set(category.categoryId, []);
      }
    });
    
    // Phân loại sản phẩm vào các danh mục
    this.products.forEach(product => {
      if (product.categoryId) {
        const productsInCategory = this.filteredProducts.get(product.categoryId) || [];
        productsInCategory.push(product);
        this.filteredProducts.set(product.categoryId, productsInCategory);
      }
    });
  }

  getProductsByCategory(categoryId: string): Product[] {
    // Trả về tối đa 8 sản phẩm cho mỗi danh mục trong trang chính
    const products = this.filteredProducts.get(categoryId) || [];
    return products.slice(0, 8);
  }

  applyFilters() {
    // Nếu sử dụng bộ lọc mới với rating hoặc categoryName, gọi API tìm kiếm
    if (this.ratingFilter || this.categoryNameFilter) {
      this.searchProducts();
      return;
    }
    
    // Kiểm tra xem có bất kỳ bộ lọc nào được áp dụng không
    const hasActiveFilters = this.nameFilter || this.selectedCategory || 
                            this.minPriceFilter !== null || this.maxPriceFilter !== null;
    
    if (!hasActiveFilters) {
      this.loadAllProducts();
      return;
    }
    
    // Lọc theo cách cũ nếu không có rating hoặc categoryNameFilter
    const filteredProducts = this.products.filter(product => {
      // Lọc theo tên
      if (this.nameFilter && !product.name?.toLowerCase().includes(this.nameFilter.toLowerCase())) {
        return false;
      }
      
      // Lọc theo danh mục
      if (this.selectedCategory && this.selectedCategory.categoryId && 
          product.categoryId !== this.selectedCategory.categoryId) {
        return false;
      }
      
      // Lọc theo giá tối thiểu
      if (this.minPriceFilter !== null && 
          (product.price === undefined || product.price < this.minPriceFilter)) {
        return false;
      }
      
      // Lọc theo giá tối đa
      if (this.maxPriceFilter !== null && 
          (product.price === undefined || product.price > this.maxPriceFilter)) {
        return false;
      }
      
      return true;
    });
    
    // Hiển thị thông báo nếu không tìm thấy sản phẩm nào và có bộ lọc được áp dụng
    if (filteredProducts.length === 0 && hasActiveFilters) {
      this.messageService.add({
        severity: 'info',
        summary: 'Thông báo',
        detail: 'Không tìm thấy sản phẩm phù hợp với bộ lọc'
      });
    }
    
    // Cập nhật lại danh sách sản phẩm và nhóm theo danh mục
    this.products = filteredProducts;
    this.groupProductsByCategory();
  }

  onFilter() {
    this.applyFilters();
    this.filterVisible = false; // Đóng bộ lọc sau khi áp dụng
  }

  clearFilters() {
    this.nameFilter = '';
    this.selectedCategory = null;
    this.minPriceFilter = null;
    this.maxPriceFilter = null;
    this.ratingFilter = null;
    this.categoryNameFilter = '';
    
    // Tải lại tất cả sản phẩm
    this.loadAllProducts();
  }

  toggleFilter() {
    this.filterVisible = !this.filterVisible;
  }

  viewAllProducts(category: Category) {
    // Điều hướng đến trang hiển thị toàn bộ sản phẩm của danh mục
    if (category.categoryId) {
      this.selectedCategory = category;
      this.router.navigate(['/products/category', category.categoryId]);
    }
  }

  showProductDetails(product: Product) {
    this.selectedProduct = product;
    this.productDialog = true;
  }

  navigateToProductDetail(product: Product) {
    if (product.productId) {
      this.router.navigate(['/product-detail', product.productId]);
    }
  }

  getSeverity(product: Product): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined {
    if (product.stock === 0) {
      return 'danger';
    }
    
    if (product.stock && product.stock <= 5) {
      return 'warn';
    }
    
    return 'success';
  }

  getInventoryStatus(product: Product): string {
    if (product.stock === 0) {
      return 'HẾT HÀNG';
    }
    
    if (product.stock && product.stock <= 5) {
      return 'SẮP HẾT';
    }
    
    return 'CÒN HÀNG';
  }

  getProductImage(product: Product): string {
    return product.imageUrls && product.imageUrls.length > 0 
      ? product.imageUrls[0] 
      : 'assets/images/product-placeholder.jpg';
  }
}