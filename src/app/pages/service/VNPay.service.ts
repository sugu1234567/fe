import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CreatePaymentRequest {
  orderId: string;
}

export interface PaymentUrlResponse {
  paymentUrl: string;
}

export interface PaymentResultRequest {
  // Các tham số trả về từ VNPay
  vnp_Amount?: string;
  vnp_BankCode?: string;
  vnp_BankTranNo?: string;
  vnp_CardType?: string;
  vnp_OrderInfo?: string;
  vnp_PayDate?: string;
  vnp_ResponseCode?: string;
  vnp_TmnCode?: string;
  vnp_TransactionNo?: string;
  vnp_TransactionStatus?: string;
  vnp_TxnRef?: string;
  vnp_SecureHash?: string;
  [key: string]: string | undefined; // Cho phép thêm các trường khác
}

interface APIResponse<T> {
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class VNPayService {
  private apiUrl = `${environment.apiUrl}/api/v1/payment`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    });
  }

  // Tạo URL thanh toán VNPAY
  createPaymentUrl(request: CreatePaymentRequest): Observable<PaymentUrlResponse> {
    const headers = this.getAuthHeaders();
    return this.http.post<APIResponse<PaymentUrlResponse>>(`${this.apiUrl}/create-payment`, request, { headers })
      .pipe(
        map(response => response.data)
      );
  }

  // Gửi kết quả thanh toán từ VNPay về backend để xử lý
  processPaymentResult(paymentParams: PaymentResultRequest): Observable<APIResponse<string>> {
    const headers = this.getAuthHeaders();
    return this.http.post<APIResponse<string>>(`${this.apiUrl}/vnpay-return`, paymentParams, { headers });
  }

  // Lấy thông tin chi tiết về kết quả thanh toán dựa vào orderId
  getPaymentDetails(orderId: string): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get<APIResponse<any>>(`${this.apiUrl}/payment-details/${orderId}`, { headers })
      .pipe(
        map(response => response.data)
      );
  }
}