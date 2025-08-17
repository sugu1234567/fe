import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

// PrimeNG Components
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { CartItemResponse, CartService } from '../../../../service/cart.service';
import { CheckoutRequest, OrderService } from '../../../../service/order.service';
import { ShippingAddressResponse, ShippingAddressService } from '../../../../service/address.service';
import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { VNPayService } from '../../../../service/VNPay.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    DropdownModule,
    RadioButtonModule,
    TableModule,
    SkeletonModule,
    ToastModule,
    DialogModule,
    HeaderComponent,
    FooterComponent
  ],
  providers: [MessageService],
  templateUrl: `./checkout.component.html`,
  styleUrls: [`./checkout.component.scss`]
})
export class CheckoutComponent implements OnInit {
  cartItems: CartItemResponse[] = [];
  totalAmount: number = 0;
  shippingFee: number = 30000; // Phí vận chuyển cố định
  loading: boolean = false;
  submitting: boolean = false;
  
  checkoutForm: FormGroup;
  savedAddresses: ShippingAddressResponse[] = [];
  loadingAddresses: boolean = false;
  selectedAddress: ShippingAddressResponse | null = null;
  selectedAddressId: string | null = null;
  showAddressSelector: boolean = false;
  
  paymentMethods = [
    { label: 'Thanh toán khi nhận hàng (COD)', value: 'COD' },
    { label: 'VNPAY', value: 'VNPAY' }
  ];

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private vnpayService: VNPayService,
    private formBuilder: FormBuilder,
    private messageService: MessageService,
    private router: Router,
    private shippingAddressService: ShippingAddressService
  ) {
    // Khởi tạo form với giá trị mặc định
    this.checkoutForm = this.formBuilder.group({
      addressId: [null, [Validators.required]],
      note: [''],
      paymentMethod: ['COD', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loading = true;
    this.loadAddresses();
    this.loadCart();
  }

  loadAddresses(): void {
    this.loadingAddresses = true;
    this.shippingAddressService.getAllAddresses()
      .pipe(finalize(() => this.loadingAddresses = false))
      .subscribe({
        next: (response) => {
          if (response && response.data) {
            this.savedAddresses = response.data;
            
            // Nếu có địa chỉ mặc định, chọn nó
            const defaultAddress = this.savedAddresses.find(address => address.default);
            if (defaultAddress) {
              this.selectAddress(defaultAddress);
            } else if (this.savedAddresses.length > 0) {
              // Nếu không có địa chỉ mặc định, chọn địa chỉ đầu tiên
              this.selectAddress(this.savedAddresses[0]);
            }
            
            // Log để kiểm tra
            console.log('Saved addresses:', this.savedAddresses);
            console.log('Selected address after loading:', this.selectedAddress);
            console.log('Form value after loading addresses:', this.checkoutForm.value);
          } else {
            console.error('Invalid response format:', response);
          }
        },
        error: (error) => {
          console.error('Error loading addresses:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không thể tải danh sách địa chỉ. Vui lòng thử lại sau.'
          });
        }
      });
  }
  
  loadCart(): void {
    this.cartService.getCart()
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response) => {
          if (response && response.data && response.data.cartItems) {
            if (response.data.cartItems.length === 0) {
              this.messageService.add({
                severity: 'warn',
                summary: 'Giỏ hàng trống',
                detail: 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán'
              });
              this.router.navigate(['/cart']);
              return;
            }
            this.cartItems = response.data.cartItems;
            this.calculateTotalAmount(); // Tính tổng tiền từ các mặt hàng
          } else {
            console.error('Invalid cart response format:', response);
          }
        },
        error: (error) => {
          console.error('Error loading cart:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không thể tải giỏ hàng. Vui lòng thử lại sau.'
          });
        }
      });
  }

  // Tính tổng tiền từ các mặt hàng trong giỏ
  calculateTotalAmount(): void {
    this.totalAmount = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  selectAddress(address: ShippingAddressResponse): void {
    // Cập nhật giá trị địa chỉ đã chọn
    this.selectedAddress = address;
    this.selectedAddressId = address.id;
    
    // Cập nhật form value - QUAN TRỌNG!
    // Sử dụng patchValue thay vì setValue để chỉ cập nhật trường cụ thể
    this.checkoutForm.patchValue({
      addressId: address.id
    });
    
    // Đánh dấu form control đã chạm vào để kích hoạt validation nếu cần
    this.checkoutForm.get('addressId')?.markAsTouched();
    
    // Đóng dialog chọn địa chỉ nếu đang mở
    this.showAddressSelector = false;
    
    // Log để kiểm tra
    console.log('Selected address:', address);
    console.log('Selected address ID:', address.id);
    console.log('Form value after selection:', this.checkoutForm.value);
  }

  showAddressDialog(): void {
    this.showAddressSelector = true;
  }

  hideAddressDialog(): void {
    this.showAddressSelector = false;
  }

  placeOrder(): void {
    // Hiển thị thông tin debug
    console.log('Selected address:', this.selectedAddress);
    console.log('Selected address ID:', this.selectedAddressId);
    console.log('Form value:', this.checkoutForm.value);
    console.log('Form status:', this.checkoutForm.status);
    console.log('Form errors:', this.checkoutForm.errors);
    console.log('AddressId control:', this.checkoutForm.get('addressId')?.value);
    console.log('AddressId errors:', this.checkoutForm.get('addressId')?.errors);
    
    // Nếu chưa chọn địa chỉ nhưng có địa chỉ đã chọn trước đó, cập nhật lại form
    if ((!this.checkoutForm.get('addressId')?.value || this.checkoutForm.get('addressId')?.invalid) && this.selectedAddress) {
      // Cập nhật lại addressId một lần nữa trước khi kiểm tra form
      this.checkoutForm.patchValue({
        addressId: this.selectedAddress.id
      });
      console.log('Updated form value before validation:', this.checkoutForm.value);
    }
    
    // Kiểm tra form hợp lệ
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      
      // Kiểm tra lỗi ở trường addressId
      if (this.checkoutForm.get('addressId')?.errors) {
        console.error('AddressId validation errors:', this.checkoutForm.get('addressId')?.errors);
      }
      
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng điền đầy đủ thông tin'
      });
      return;
    }

    // Kiểm tra địa chỉ đã chọn
    if (!this.selectedAddress) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng chọn địa chỉ giao hàng'
      });
      return;
    }

    // Tiến hành đặt hàng
    this.submitting = true;
    const cartItemIds = this.cartItems.map(item => item.cartItemId);
    
    const checkoutRequest: CheckoutRequest = {
      cartItemIds: cartItemIds,
      shippingAddress: this.selectedAddress.address,
      phoneNumber: this.selectedAddress.phoneNumber,
      note: this.checkoutForm.value.note,
      paymentMethod: this.checkoutForm.value.paymentMethod
    };

    console.log('Sending checkout request:', checkoutRequest);

    this.orderService.checkout(checkoutRequest)
      .pipe(finalize(() => this.submitting = false))
      .subscribe({
        next: (order) => {
          console.log('Order created successfully:', order);
          
          // Nếu phương thức thanh toán là VNPAY, tạo URL thanh toán và chuyển hướng
          if (this.checkoutForm.value.paymentMethod === 'VNPAY' && order.orderId) {
            this.processVnPayPayment(order.orderId);
            return;
          }
          this.router.navigate(['/homes']);
          this.messageService.add({
            severity: 'success',
            summary: 'Đặt hàng thành công',
            detail: `Đơn hàng đã được tạo thành công`
          });
          
        },
        error: (error) => {
          console.error('Error creating order:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: error?.message || 'Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại sau.'
          });
        }
      });
  }

  // Xử lý thanh toán VNPAY
  processVnPayPayment(orderId: string): void {
    this.vnpayService.createPaymentUrl({ orderId: orderId })
      .pipe(finalize(() => this.submitting = false))
      .subscribe({
        next: (response) => {
          console.log('VNPAY payment URL:', response);
          if (response && response.paymentUrl) {
            // Chuyển hướng người dùng đến trang thanh toán VNPAY
            window.location.href = response.paymentUrl;
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Lỗi',
              detail: 'Không thể tạo đường dẫn thanh toán VNPAY'
            });
          }
        },
        error: (error) => {
          console.error('Error creating VNPAY payment URL:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: error?.message || 'Có lỗi xảy ra khi tạo đường dẫn thanh toán VNPAY'
          });
        }
      });
  }

  navigateToAddresses(): void {
    // Lưu trạng thái giỏ hàng vào localStorage nếu cần
    this.router.navigate(['/account/addresses'], { queryParams: { returnUrl: '/checkout' } });
    this.hideAddressDialog();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  getTotalPayment(): number {
    return this.totalAmount + this.shippingFee;
  }
}