import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';

// PrimeNG Components
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { OrderService } from '../../../../service/order.service';
import { PaymentResultRequest, VNPayService } from '../../../../service/VNPay.service';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    ProgressSpinnerModule,
    ToastModule,
    HeaderComponent,
    FooterComponent
  ],
  providers: [MessageService],
  templateUrl: './payment-result.component.html',
  styleUrls: ['./payment-result.component.scss']
})
export class PaymentResultComponent implements OnInit {
  loading: boolean = true;
  success: boolean = false;
  message: string = '';
  orderId: string | null = null;
  errorCode: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService,
    private orderService: OrderService,
    private vnpayService: VNPayService
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const paymentParams: PaymentResultRequest = { ...params };
      
      // Gửi kết quả thanh toán đến backend để xử lý
      this.vnpayService.processPaymentResult(paymentParams)
        .pipe(
          finalize(() => {
            this.loading = false;
          })
        )
        .subscribe(
          response => {
            console.log('Kết quả xử lý thanh toán từ backend:', response);
          },
          error => {
            console.error('Lỗi khi gửi kết quả thanh toán:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Lỗi',
              detail: 'Không thể cập nhật trạng thái đơn hàng'
            });
          }
        );
      const vnp_ResponseCode = params['vnp_ResponseCode'];
      const vnp_OrderInfo = params['vnp_OrderInfo'] || '';
      
      //trích xuất orderId từ vnp_OrderInfo
      const orderIdMatch = vnp_OrderInfo.match(/Thanh toan don hang (.*)/);
      if (orderIdMatch && orderIdMatch.length > 1) {
        this.orderId = orderIdMatch[1];
      }
      
      // Xác định kết quả thanh toán
      if (vnp_ResponseCode === '00') {
        this.success = true;
        this.message = 'Thanh toán thành công';
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Thanh toán đơn hàng đã hoàn tất'
        });
      } else {
        this.success = false;
        this.errorCode = vnp_ResponseCode || 'unknown'; // Đảm bảo errorCode luôn là string
        this.message = this.getErrorMessage(this.errorCode!); // Sử dụng non-null assertion nếu chắc chắn không null
        this.messageService.add({
          severity: 'error',
          summary: 'Thất bại',
          detail: this.message
        });
      } 
      this.loading = false;
    });
    
  }

  // Hàm chuyển mã lỗi thành thông báo người dùng
  getErrorMessage(errorCode: string): string {
    switch (errorCode) {
      case '01':
        return 'Giao dịch đã tồn tại';
      case '02':
        return 'Merchant không hợp lệ';
      case '03':
        return 'Dữ liệu gửi sang không đúng định dạng';
      case '04':
        return 'Khởi tạo giao dịch không thành công do Website đang bị tạm khóa';
      case '05':
        return 'Giao dịch không thành công do: Quý khách nhập sai mật khẩu quá số lần quy định';
      case '06':
        return 'Giao dịch không thành công do Quý khách nhập sai mật khẩu ngân hàng';
      case '07':
        return 'Giao dịch bị nghi ngờ gian lận';
      case '09':
        return 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị khóa';
      case '10':
        return 'Giao dịch không thành công do: Quý khách nhập sai mã OTP';
      case '11':
        return 'Giao dịch không thành công do: Đã hết hạn chờ thanh toán';
      case '12':
        return 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị giới hạn giao dịch';
      case '13':
        return 'Giao dịch không thành công do Quý khách nhập sai mật khẩu xác thực giao dịch';
      case '24':
        return 'Giao dịch không thành công do: Khách hàng hủy giao dịch';
      case '51':
        return 'Giao dịch không thành công do: Tài khoản không đủ số dư để thực hiện giao dịch';
      case '65':
        return 'Giao dịch không thành công do: Tài khoản của Quý khách đã vượt quá hạn mức giao dịch trong ngày';
      case '75':
        return 'Ngân hàng thanh toán đang bảo trì';
      case '79':
        return 'Giao dịch không thành công do: Nhập sai mật khẩu thanh toán quá số lần quy định';
      case '99':
        return 'Các lỗi khác';
      default:
        return 'Thanh toán không thành công. Vui lòng thử lại sau.';
    }
  }

  // Chuyển về trang chủ
  navigateToHome(): void {
    this.router.navigate(['/homes']);
  }

  // Chuyển đến trang chi tiết đơn hàng
  navigateToOrderDetail(): void {
    if (this.orderId) {
      this.router.navigate(['/account/orders', this.orderId]);
    } else {
      this.router.navigate(['/account/orders']);
    }
  }
}