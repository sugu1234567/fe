import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Product {
    productId?: string;
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    deleted?: boolean;
    inventoryStatus?: string;
    categoryId?: string;
    categoryName?: string;
    imageUrls?: string[];
    rating?: number;
    averageRating?: number;
    totalReviews?: number;
}

interface PageResponse<T> {
    data: {
        content: T[];
        totalElements: number;
        totalPages: number;
        size: number;
        number: number;
    };
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private apiUrl = `${environment.apiUrl}/api/v1/products`;

    constructor(private http: HttpClient) {}

    private getAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('token');
        return new HttpHeaders({
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json' // Có thể bỏ nếu dùng multipart/form-data
        });
    }

    // Lấy tất cả sản phẩm với phân trang
    getProducts(page: number = 0, size: number = 10, sort: string = 'name,ASC'): Observable<{ products: Product[], total: number }> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        const headers = this.getAuthHeaders();

        return this.http.get<PageResponse<Product>>(`${this.apiUrl}/all`, { params, headers })
            .pipe(
                map(response => ({
                    products: response.data.content,
                    total: response.data.totalElements
                }))
            );
    }

    getProductById(productId: string): Observable<Product> {
        const headers = this.getAuthHeaders();
        return this.http.get<Product>(`${this.apiUrl}/${productId}`, { headers });
      }
      

    // Tìm kiếm sản phẩm
    searchProducts(name?: string, categoryName?: string, minPrice?: number, rating?: number, page: number = 0, size: number = 10): Observable<{ products: Product[], total: number }> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
    
        if (name) params = params.set('name', name);
        if (categoryName) params = params.set('categoryName', categoryName);
        if (minPrice) params = params.set('minPrice', minPrice.toString());
        if (rating) params = params.set('rating', rating.toString());
    
        const headers = this.getAuthHeaders();
    
        return this.http.get<PageResponse<Product>>(this.apiUrl, { params, headers })
            .pipe(
                map(response => ({
                    products: response.data.content,
                    total: response.data.totalElements
                }))
            );
    }

    // Tạo sản phẩm mới
    createProduct(product: Product, files: File[]): Observable<Product> {
        const formData = new FormData();
        const request = {
            name: product.name,
            description: product.description,
            price: product.price,
            categoryId: product.categoryId
        };

        formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));
        files.forEach(file => formData.append('images', file));

        const token = localStorage.getItem('token');
        const headers = token ? new HttpHeaders({ 'Authorization': `Bearer ${token}` }) : new HttpHeaders();

        return this.http.post<Product>(this.apiUrl, formData, { headers });
    }

    // Cập nhật sản phẩm
    updateProduct(productId: string, product: Product, files: File[]): Observable<Product> {
        const formData = new FormData();
        const request = {
            name: product.name,
            description: product.description,
            price: product.price,
            categoryId: product.categoryId
        };

        formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }));
        files.forEach(file => formData.append('images', file));

        const token = localStorage.getItem('token');
        const headers = token ? new HttpHeaders({ 'Authorization': `Bearer ${token}` }) : new HttpHeaders();

        return this.http.put<Product>(`${this.apiUrl}/${productId}`, formData, { headers });
    }

    // Xóa sản phẩm
    deleteProduct(productId: string): Observable<void> {
        const headers = this.getAuthHeaders();
        return this.http.delete<void>(`${this.apiUrl}/${productId}`, { headers });
    }

    getProductsMini(): Observable<Product[]> {
        return this.getProducts(0, 5).pipe(map(data => data.products));
    }

    getProductsSmall(): Observable<Product[]> {
        return this.getProducts(0, 10).pipe(map(data => data.products));
    }
}