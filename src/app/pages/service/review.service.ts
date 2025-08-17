import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Review {
    reviewId?: string;
    userId?: string;
    fullName?: string;
    productId?: string;
    productName?: string;
    orderDetailId?: string;
    rating?: number;
    comment?: string;
    createdAt?: Date;
}

export interface ReviewRequest {
    productId: string;
    orderDetailId: string;
    rating: number;
    comment?: string;
}

export interface UpdateReviewRequest {
    rating: number;
    comment?: string;
}

interface APIResponse<T> {
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    private apiUrl = `${environment.apiUrl}/api/v1/reviews`;

    constructor(private http: HttpClient) {}

    private getAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('token');
        return new HttpHeaders({
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
        });
    }

    createReview(request: ReviewRequest): Observable<Review> {
        const headers = this.getAuthHeaders();
        return this.http.post<APIResponse<Review>>(this.apiUrl, request, { headers })
            .pipe(map(response => response.data));
    }

    getAllReviews(): Observable<Review[]> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<Review[]>>(this.apiUrl, { headers })
            .pipe(map(response => response.data));
    }

    updateReview(reviewId: string, request: UpdateReviewRequest): Observable<Review> {
        const headers = this.getAuthHeaders();
        return this.http.put<APIResponse<Review>>(`${this.apiUrl}/${reviewId}`, request, { headers })
            .pipe(map(response => response.data));
    }

    deleteReview(reviewId: string): Observable<void> {
        const headers = this.getAuthHeaders();
        return this.http.delete<APIResponse<void>>(`${this.apiUrl}/${reviewId}`, { headers })
            .pipe(map(response => response.data));
    }

    getReviewById(reviewId: string): Observable<Review> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<Review>>(`${this.apiUrl}/${reviewId}`, { headers })
            .pipe(map(response => response.data));
    }

    getReviewByProduct(productId: string): Observable<Review> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<Review>>(`${this.apiUrl}/${productId}`, { headers })
            .pipe(map(response => response.data));
    }
}