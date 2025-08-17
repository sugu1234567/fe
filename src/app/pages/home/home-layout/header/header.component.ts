import { Component, OnInit, OnDestroy, ElementRef, ViewChild, HostListener, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Menu, MenuModule } from 'primeng/menu';

import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Product, ProductService } from '../../../service/product.service';
import { Category, CategoryService } from '../../../service/category.service';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    InputTextModule,
    MenuModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
  @ViewChild('searchInput') searchInput!: ElementRef;
  @ViewChild('menu') menu!: Menu;
  
  
  // Signals for reactive state management
  searchTerm = signal('');
  categories = signal<Category[]>([]);
  showCategories = signal(false);
  searchResults = signal<Product[]>([]);
  showSearchDropdown = signal(false);
  isSearching = signal(false);
  selectedIndex = signal(-1);

  items: MenuItem[] = [
    { label: 'Profile', icon: 'pi pi-user', command: () => this.navigateToProfile() },
    { label: 'Logout', icon: 'pi pi-sign-out', command: () => this.logout() }
  ];

  // Search subject for debouncing
  private searchSubject = new Subject<string>();
  private subscriptions: Subscription[] = [];

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.setupSearchDebounce();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.searchSubject.complete();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    const searchContainer = target.closest('.search-container');
    
    if (!searchContainer) {
      this.hideSearchDropdown();
    }
  }

  setupSearchDebounce() {
    const searchSub = this.searchSubject
      .pipe(
        debounceTime(1000), // 1 giây debounce
        distinctUntilChanged(),
        switchMap(searchTerm => {
          if (searchTerm.trim().length === 0) {
            this.showSearchDropdown.set(false);
            return of({ products: [], total: 0 });
          }

          this.isSearching.set(true);
          return this.productService.searchProducts(searchTerm.trim(), undefined, undefined, undefined, 0, 5)
            .pipe(
              catchError(error => {
                console.error('Search error:', error);
                return of({ products: [], total: 0 });
              })
            );
        })
      )
      .subscribe(result => {
        this.isSearching.set(false);
        this.searchResults.set(result.products);
        this.showSearchDropdown.set(result.products.length > 0);
        this.selectedIndex.set(-1);
      });

    this.subscriptions.push(searchSub);
  }

  handleSearchKeyUp(event: KeyboardEvent) {
    const target = event.target as HTMLInputElement;
    const value = target.value;
    this.searchTerm.set(value);

    // Xử lý phím Enter
    if (event.key === 'Enter') {
      if (this.selectedIndex() >= 0 && this.searchResults().length > 0) {
        this.selectProduct(this.searchResults()[this.selectedIndex()]);
      } else {
        this.searchProducts();
      }
      return;
    }

    // Xử lý phím Escape
    if (event.key === 'Escape') {
      this.hideSearchDropdown();
      return;
    }

    // Xử lý phím mũi tên lên/xuống
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const maxIndex = this.searchResults().length - 1;
      this.selectedIndex.set(Math.min(this.selectedIndex() + 1, maxIndex));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.selectedIndex.set(Math.max(this.selectedIndex() - 1, -1));
      return;
    }

    // Trigger search với debounce
    this.searchSubject.next(value);
  }

  searchProducts() {
    const term = this.searchTerm().trim();
    if (term) {
      this.hideSearchDropdown();
      this.router.navigate(['/product'], {
        queryParams: { name: term }
      });
    }
  }

  selectProduct(product: Product) {
    this.hideSearchDropdown();
    this.router.navigate(['/product-detail', product.productId]);
  }

  hideSearchDropdown() {
    this.showSearchDropdown.set(false);
    this.searchResults.set([]);
    this.selectedIndex.set(-1);
  }

  onSearchFocus() {
    if (this.searchResults().length > 0 && this.searchTerm().trim()) {
      this.showSearchDropdown.set(true);
    }
  }

  onSearchBlur() {
    // Delay để cho phép click vào dropdown items
    setTimeout(() => {
      this.hideSearchDropdown();
    }, 200);
  }

  clearSearch() {
    this.searchTerm.set('');
    this.hideSearchDropdown();
    this.searchInput.nativeElement.focus();
  }

  loadCategories() {
    const categorySub = this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories.set(response.categories);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
    this.subscriptions.push(categorySub);
  }

  toggleCategories(event: Event) {
    event.preventDefault();
    this.showCategories.set(!this.showCategories());
  }

toggleMenu(event: Event) {
    this.menu.toggle(event);
  }

  navigateToProfile() {
    console.log('Navigate to Profile');
    this.router.navigate(['/profile']);
  }

  logout() {
    console.log('Logout clicked');
    this.authService.logout().subscribe({
      next: () => {
        console.log('Logout successful');
        // Điều hướng về trang chủ sau khi logout
        this.router.navigate(['/homes']);
      },
      error: (error) => {
        console.error('Logout failed:', error);
      }
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  }

  getProductImage(product: Product): string {
    return product.imageUrls && product.imageUrls.length > 0 
      ? product.imageUrls[0] 
      : 'assets/images/no-image.png';
  }

  trackByProductId(index: number, product: Product): string {
    return product.productId || index.toString();
  }

  isItemSelected(index: number): boolean {
    return this.selectedIndex() === index;
  }
}