import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Interfaces cho response từ backend
export interface DashboardStatsResponse {
  totalOrders: number;
  currentMonthRevenue: number;
  pendingOrders: number;
  processingOrders: number;
}

export interface TopSellingProductResponse {
  productId: string;
  productName: string;
  imageUrl: string;
  price: number;
  totalSold: number;
  totalRevenue: number;
}

export interface RecentSoldProductResponse {
  productId: string;
  productName: string;
  imageUrl: string;
  price: number;
  quantitySold: number;
  soldAt: string;
  orderNumber: string;
}

export interface APIResponse<T> {
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = `${environment.apiUrl}/api/v1/dashboard`;

  constructor(private http: HttpClient) {}

  // Lấy thống kê dashboard
  getDashboardStats(): Observable<DashboardStatsResponse> {
    return this.http.get<DashboardStatsResponse>(`${this.apiUrl}/stats`);
  }

  // Lấy top sản phẩm bán chạy
  getTopSellingProducts(): Observable<APIResponse<TopSellingProductResponse[]>> {
    return this.http.get<APIResponse<TopSellingProductResponse[]>>(`${this.apiUrl}/products/top-selling`);
  }

  // Lấy sản phẩm bán gần đây
  getRecentSoldProducts(): Observable<APIResponse<RecentSoldProductResponse[]>> {
    return this.http.get<APIResponse<RecentSoldProductResponse[]>>(`${this.apiUrl}/products/recent-sold`);
  }
}