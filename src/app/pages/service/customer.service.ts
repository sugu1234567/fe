import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Customer {
    userId?: number;
    fullName?: string;
    password?: string;
    email?: string;
    gender?: string;
    dob?: string;
    phone?: number;
    avatarUrl?: string;
    role?: string;
}

interface ApiResponse<T> {
    code: number;
    data: T;
    message?: string;
}

interface PageResponse<T> {
    code: number;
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
export class CustomerService {
    private apiUrl = `${environment.apiUrl}/api/v1/users`;

    constructor(private http: HttpClient) {}

    // Helper method to get auth headers
    private getAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        if (token) {
            return new HttpHeaders({
                'Authorization': `Bearer ${token}`
            });
        }
        return new HttpHeaders();
    }

    // Helper method to get auth headers for multipart requests
    private getMultipartAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        if (token) {
            // Don't set Content-Type for multipart, let browser set it with boundary
            return new HttpHeaders({
                'Authorization': `Bearer ${token}`
            });
        }
        return new HttpHeaders();
    }

    getProfile(): Observable<Customer> {
        return this.http.get<ApiResponse<Customer>>(`${this.apiUrl}/me`, {
            headers: this.getAuthHeaders()
        }).pipe(
            map(response => response.data)
        );
    }

    searchCustomers(keyword: string = '', page: number = 0, size: number = 10, sort: string = 'userId,DESC'): Observable<{ customers: Customer[], total: number }> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', sort);

        if (keyword) {
            params = params.set('keyword', keyword);
        }

        return this.http.get<PageResponse<Customer>>(this.apiUrl, { 
            params,
            headers: this.getAuthHeaders()
        }).pipe(
            map(response => ({
                customers: response.data.content,
                total: response.data.totalElements
            }))
        );
    }

    createCustomer(customer: Customer, avatarFile?: File): Observable<Customer> {
        const formData = new FormData();
        const request = {
            fullName: customer.fullName,
            email: customer.email,
password: customer.password,
            gender: customer.gender,
            dob: customer.dob,
            phone: customer.phone,
            role: customer.role
        };

        // Use JSON string instead of Blob for better compatibility
        formData.append('request', JSON.stringify(request));
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        }

        return this.http.post<ApiResponse<Customer>>(this.apiUrl, formData, {
            headers: this.getMultipartAuthHeaders()
        }).pipe(
            map(response => response.data)
        );
    }

    updateProfile(customer: Customer, avatarFile?: File): Observable<Customer> {
        const formData = new FormData();
        const request = {
            fullName: customer.fullName,
            email: customer.email,
            gender: customer.gender,
            dob: customer.dob,
            phone: customer.phone,
            role: customer.role
        };

        formData.append('request', JSON.stringify(request));
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        }

        return this.http.patch<ApiResponse<Customer>>(`${this.apiUrl}/me`, formData, {
            headers: this.getMultipartAuthHeaders()
        }).pipe(
            map(response => response.data)
        );
    }

    updateCustomer(email: string, customer: Customer, avatarFile?: File): Observable<Customer> {
        const formData = new FormData();
        const request = {
            fullName: customer.fullName,
            gender: customer.gender,
            dob: customer.dob,
            phone: customer.phone,
            role: customer.role
        };

        formData.append('request', JSON.stringify(request));
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        }

        // Encode email to handle special characters
        const encodedEmail = encodeURIComponent(email);
        
        return this.http.patch<ApiResponse<Customer>>(`${this.apiUrl}/${encodedEmail}`, formData, {
            headers: this.getMultipartAuthHeaders()
        }).pipe(
            map(response => response.data)
        );
    }

    deleteCustomer(email: string): Observable<void> {
        const encodedEmail = encodeURIComponent(email);
        return this.http.delete<void>(`${this.apiUrl}/${encodedEmail}`, {
            headers: this.getAuthHeaders()
        });
    }
}