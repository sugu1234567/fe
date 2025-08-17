import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Order {
    orderId?: string;
    userId?: string;
    fullName?: string;
    phoneNumber?: string;
    shippingAddress?: string;
    note?: string;
    totalPrice?: number;
    status: string;
    createdAt?: Date;
    paymentMethod?: string;
}

export interface OrderDetail {
    orderDetailId?: string;
    orderId?: string;
    productName?: string;
    productId?: string;
    quantity?: number;
    price?: number;
    total?: number;
}

export interface CheckoutRequest {
    cartItemIds: string[];
    phoneNumber: string;
    shippingAddress: string;
    note?: string;
    paymentMethod: string;
}

export interface UpdateStatusRequest {
    newStatus: string;
}

interface APIResponse<T> {
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private apiUrl = `${environment.apiUrl}/api/v1/orders`;

    constructor(private http: HttpClient) {}

    private getAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('token');
        return new HttpHeaders({
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
        });
    }

    // Checkout from cart
    checkout(request: CheckoutRequest): Observable<Order> {
        const headers = this.getAuthHeaders();
        return this.http.post<APIResponse<Order>>(`${this.apiUrl}/checkout`, request, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    // Get all orders for current user
    getAllOrders(): Observable<Order[]> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<Order[]>>(this.apiUrl, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    getAllMyOrders(): Observable<Order[]> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<Order[]>>(`${this.apiUrl}/my-orders`, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    // Get order details
    getOrderDetails(orderId: string): Observable<OrderDetail[]> {
        const headers = this.getAuthHeaders();
        return this.http.get<APIResponse<OrderDetail[]>>(`${this.apiUrl}/${orderId}/details`, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    // Cancel order
    cancelOrder(orderId: string): Observable<void> {
        const headers = this.getAuthHeaders();
        return this.http.put<APIResponse<void>>(`${this.apiUrl}/${orderId}/cancel`, {}, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    // Update order status (Admin only)
    updateOrderStatus(orderId: string, request: UpdateStatusRequest): Observable<Order> {
        const headers = this.getAuthHeaders();
        return this.http.put<APIResponse<Order>>(`${this.apiUrl}/${orderId}/status`, request, { headers })
            .pipe(
                map(response => response.data)
            );
    }

    processPaymentResult(orderId: string, paymentStatus: boolean): Observable<Order> {
        const headers = this.getAuthHeaders();
        return this.http.put<APIResponse<Order>>(
          `${this.apiUrl}/${orderId}/payment-result`, 
          { success: paymentStatus },
          { headers }
        ).pipe(
          map(response => response.data)
        );
      }
}