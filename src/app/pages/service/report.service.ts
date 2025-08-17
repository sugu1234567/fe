import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface RevenueReportRequest {
  startDate: string;
  endDate: string;
}

export interface TopProductsRequest {
  startDate: string;
  endDate: string;
  limit: number;
}

export interface RevenueReport {
  startDate: string;
  endDate: string;
  totalRevenue: number;
  orderCount: number;
  averageOrderValue: number;
  totalProductsSold: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  category: string;
  quantitySold: number;
  revenue: number;
}

interface APIResponse<T> {
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}/api/v1/reports`;

  constructor(private http: HttpClient) {}

  // Get revenue report
  getRevenueReport(request: RevenueReportRequest): Observable<RevenueReport> {
    return this.http.post<APIResponse<RevenueReport>>(`${this.apiUrl}/revenue`, request)
      .pipe(
        map(response => response.data)
      );
  }

  // Get top selling products
  getTopSellingProducts(request: TopProductsRequest): Observable<TopProduct[]> {
    return this.http.post<APIResponse<TopProduct[]>>(`${this.apiUrl}/products/top-selling`, request)
      .pipe(
        map(response => response.data)
      );
  }
}