import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Category {
    categoryId?: string;
    name?: string;
    description?: string;
}

interface ApiResponse {
    code: number;
    data: Category[];
}

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = `${environment.apiUrl}/api/v1/categories`;

    constructor(private http: HttpClient) {}

    getCategories(page: number = 0, size: number = 10, sort: string = 'name,ASC'): Observable<{ categories: Category[], total: number }> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        return this.http.get<ApiResponse>(`${this.apiUrl}/all`, { params })
            .pipe(
                map(response => ({
                    categories: response.data,
                    total: response.data.length
                }))
            );
    }

    searchCategories(name?: string, page: number = 0, size: number = 10): Observable<{ categories: Category[], total: number }> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (name) params = params.set('name', name);

        return this.http.get<ApiResponse>(this.apiUrl, { params })
            .pipe(
                map(response => ({
                    categories: response.data,
                    total: response.data.length
                }))
            );
    }

    createCategory(category: Category): Observable<Category> {
        const request = {
            name: category.name,
            description: category.description
        };
        return this.http.post<Category>(this.apiUrl, request);
    }

    updateCategory(name: string, category: Category): Observable<Category> {
        const request = {
            name: category.name,
            description: category.description
        };
        return this.http.put<Category>(`${this.apiUrl}/${name}`, request);
    }

    deleteCategory(name: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${name}`);
    }

    getCategoriesMini(): Observable<Category[]> {
        return this.getCategories(0, 5).pipe(map(data => data.categories));
    }

    getCategoriesSmall(): Observable<Category[]> {
        return this.getCategories(0, 10).pipe(map(data => data.categories));
    }
}