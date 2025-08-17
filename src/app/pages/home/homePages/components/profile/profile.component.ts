import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PanelModule } from 'primeng/panel';
import { DividerModule } from 'primeng/divider';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';
import { RatingModule } from 'primeng/rating';
import { DropdownModule } from 'primeng/dropdown';
import { AuthService } from '../../../../service/auth.service';
import { CustomerService, Customer } from '../../../../service/customer.service';
import { OrderService, Order, OrderDetail } from '../../../../service/order.service';
import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';
import { ShippingAddressResponse, ShippingAddressService } from '../../../../service/address.service';
import { ReviewService, ReviewRequest } from '../../../../service/review.service';
import { ProvinceService, Province, District, Ward } from '../../../../service/province.service';

@Component({
  selector: 'profile-root',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    PanelModule,
    DividerModule,
    FormsModule,
    ReactiveFormsModule,
    ToastModule,
    TableModule,
    PaginatorModule,
    CheckboxModule,
    DialogModule,
    ConfirmDialogModule,
    RatingModule,
    DropdownModule,
    HeaderComponent,
    FooterComponent
  ],
  providers: [CustomerService, AuthService, MessageService, OrderService, ShippingAddressService, ConfirmationService, ReviewService, ProvinceService],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  userInfo: Customer = {};
  isLoading = true;
  activeSection = 'profile';

  // Order related properties
  orders: Order[] = [];
  totalRecords: number = 0;
  rows: number = 10;

  selectedOrder: Order | null = null;
  orderDetails: OrderDetail[] = [];
  showOrderDetails = false;
  loadingOrders = false;

  // Shipping address related properties
  addresses: ShippingAddressResponse[] = [];
  loadingAddresses = false;
  showAddressDialog = false;
  editingAddress: boolean = false;
  selectedAddress: ShippingAddressResponse | null = null;
  
  // Province, District, Ward data
  provinces: Province[] = [];
  districts: District[] = [];
  wards: Ward[] = [];
  loadingProvinces = false;
  loadingDistricts = false;
  loadingWards = false;
  
  // Review related properties
  showReviewDialog = false;
  selectedProductForReview: OrderDetail | null = null;
  reviewForm = {
    productId: '',
    orderDetailId: '',
    rating: 0,
    comment: ''
  };
  
  addressForm = {
    id: '',
    fullName: '',
    phone: '',
    street: '',
    ward: '',
    district: '',
    province: '',
    wardName: '',
    districtName: '',
    provinceName: '',
    default: false
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    private customerService: CustomerService,
    private authService: AuthService,
    private orderService: OrderService,
    private shippingAddressService: ShippingAddressService,
    private reviewService: ReviewService,
    private provinceService: ProvinceService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadUserProfile();
    this.loadProvincesAsync();
  }

  loadUserProfile() {
    this.isLoading = true;
    this.customerService.getProfile().subscribe({
      next: (response: Customer) => {
        this.userInfo = response;
        this.isLoading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải thông tin người dùng. ' + error.message
        });
        this.isLoading = false;
      }
    });
  }

  changeSection(section: string) {
    this.activeSection = section;
    if (section === 'changePassword') {
      this.passwordForm = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      };
    } else if (section === 'orders') {
      this.loadOrders();
    } else if (section === 'addresses') {
      this.loadAddresses();
    }
  }

  // Province/District/Ward Management
  async loadProvincesAsync() {
  this.loadingProvinces = true;
  try {
    this.provinces = await this.provinceService.getProvincesAsync();
  } catch (error) {
    console.error('Error loading provinces:', error);
    this.messageService.add({
      severity: 'error',
      summary: 'Lỗi',
      detail: 'Không thể tải danh sách tỉnh thành: '
    });
  } finally {
    this.loadingProvinces = false;
  }
}

async onProvinceChangeAsync(provinceCode: number) {
  if (!provinceCode) {
    this.districts = [];
    this.wards = [];
    this.addressForm.district = '';
    this.addressForm.ward = '';
    return;
  }

  const selectedProvince = this.provinces.find(p => p.code === provinceCode);
  if (selectedProvince) {
    this.addressForm.provinceName = selectedProvince.name;
  }

  this.loadingDistricts = true;
  try {
    this.districts = await this.provinceService.getDistrictsByProvinceAsync(provinceCode);
    this.wards = [];
    this.addressForm.district = '';
    this.addressForm.ward = '';
  } catch (error) {
    console.error('Error loading districts:', error);
    this.messageService.add({
      severity: 'error',
      summary: 'Lỗi',
      detail: 'Không thể tải danh sách quận/huyện: ' 
    });
  } finally {
    this.loadingDistricts = false;
  }
}

async onDistrictChangeAsync(districtCode: number) {
  if (!districtCode) {
    this.wards = [];
    this.addressForm.ward = '';
    return;
  }

  const selectedDistrict = this.districts.find(d => d.code === districtCode);
  if (selectedDistrict) {
    this.addressForm.districtName = selectedDistrict.name;
  }

  this.loadingWards = true;
  try {
    this.wards = await this.provinceService.getWardsByDistrictAsync(districtCode);
    this.addressForm.ward = '';
  } catch (error) {
    console.error('Error loading wards:', error);
    this.messageService.add({
      severity: 'error',
      summary: 'Lỗi',
      detail: 'Không thể tải danh sách phường/xã: ' 
    });
  } finally {
    this.loadingWards = false;
  }
}

  onWardChange(wardCode: number) {
    const selectedWard = this.wards.find(w => w.code === wardCode);
    if (selectedWard) {
      this.addressForm.wardName = selectedWard.name;
    }
  }

  // Password Management
  changePassword() {
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Mật khẩu xác nhận không khớp.'
      });
      return;
    }

    this.authService.changePassword(
      this.passwordForm.currentPassword,
      this.passwordForm.newPassword
    ).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Đổi mật khẩu thành công.'
        });
        this.passwordForm = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };
        this.activeSection = 'profile';
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: error?.error?.message || 'Đổi mật khẩu thất bại.'
        });
      }
    });
  }

  // Order Management
  loadOrders() {
    this.loadingOrders = true;
    this.orderService.getAllMyOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.loadingOrders = false;
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải danh sách đơn hàng. ' + err.message
        });
        this.loadingOrders = false;
      }
    });
  }

  viewOrderDetails(order: Order) {
    this.selectedOrder = order;
    this.loadOrderDetails(order.orderId!);
  }

  loadOrderDetails(orderId: string) {
    this.orderService.getOrderDetails(orderId).subscribe({
      next: (details) => {
        this.orderDetails = details;
        this.showOrderDetails = true;
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải chi tiết đơn hàng. ' + err.message
        });
      }
    });
  }

  cancelOrder(order: Order) {
    this.confirmationService.confirm({
      message: 'Bạn có chắc chắn muốn hủy đơn hàng này?',
      header: 'Xác nhận hủy đơn',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.orderService.cancelOrder(order.orderId!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Thành công',
              detail: 'Đơn hàng đã được hủy.'
            });
            this.loadOrders();
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Lỗi',
              detail: 'Không thể hủy đơn hàng. ' + err.message
            });
          }
        });
      }
    });
  }

  getStatusLabel(status: string): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Chờ xác nhận',
      'PROCESSING': 'Đang xử lý',
      'COMPLETED': 'Đã hoàn thành',
      'CANCELLED': 'Đã hủy'
    };
    return statusMap[status] || status;
  }

  getStatusSeverity(status: string): string {
    const severityMap: { [key: string]: string } = {
      'PENDING': 'warning',
      'PROCESSING': 'info',
      'COMPLETED': 'success',
      'CANCELLED': 'danger'
    };
    return severityMap[status] || 'info';
  }

  // Review Management
  openReviewDialog(orderDetail: OrderDetail) {
    this.selectedProductForReview = orderDetail;
    this.reviewForm = {
      productId: orderDetail.productId || '',
      orderDetailId: orderDetail.orderDetailId || '',
      rating: 0,
      comment: ''
    };
    this.showReviewDialog = true;
  }

  submitReview() {
    if (this.reviewForm.rating === 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng chọn số sao đánh giá'
      });
      return;
    }

    if (!this.reviewForm.comment) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng nhập nhận xét của bạn'
      });
      return;
    }

    const reviewRequest: ReviewRequest = {
      productId: this.reviewForm.productId,
      orderDetailId: this.reviewForm.orderDetailId,
      rating: this.reviewForm.rating,
      comment: this.reviewForm.comment
    };

    this.reviewService.createReview(reviewRequest).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Đánh giá sản phẩm thành công'
        });
        this.showReviewDialog = false;
      },
      error: (err) => {
        let errorMessage = 'Không thể gửi đánh giá. ';
        
        if (err.error && err.error.code === 'ALREADY_REVIEWED') {
          errorMessage = 'Sản phẩm này đã được đánh giá.';
        } else if (err.error && err.error.message) {
          errorMessage += err.error.message;
        } else {
          errorMessage += err.message || 'Đã xảy ra lỗi.';
        }
        
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: errorMessage
        });
      }
    });
  }

  // Shipping Address Management
  loadAddresses() {
    this.loadingAddresses = true;
    this.shippingAddressService.getAllAddresses().subscribe({
      next: (response) => {
        this.addresses = response.data;
        this.loadingAddresses = false;
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể tải danh sách địa chỉ. ' + err.message
        });
        this.loadingAddresses = false;
      }
    });
  }

  openAddressDialog(edit: boolean = false, address?: ShippingAddressResponse) {
    this.editingAddress = edit;
    
    if (edit && address) {
      this.selectedAddress = address;
      this.addressForm = {
        id: address.id,
        fullName: address.fullName,
        phone: address.phoneNumber,
        street: address.street || '',
        ward: address.ward || '',
        district: address.district || '',
        province: address.province || '',
        wardName: address.ward || '',
        districtName: address.district || '',
        provinceName: address.province || '',
        default: address.default
      };
      
      // Load corresponding districts and wards if editing
      if (address.province) {
        const province = this.provinces.find(p => p.name === address.province);
        if (province) {
          this.onProvinceChangeAsync(province.code);
        }
      }
    } else {
      this.selectedAddress = null;
      this.addressForm = {
        id: '',
        fullName: '',
        phone: '',
        street: '',
        ward: '',
        district: '',
        province: '',
        wardName: '',
        districtName: '',
        provinceName: '',
        default: false
      };
      this.districts = [];
      this.wards = [];
    }
    
    this.showAddressDialog = true;
  }

  saveAddress() {
    if (!this.addressForm.fullName || !this.addressForm.phone || !this.addressForm.street ||
        !this.addressForm.province || !this.addressForm.district || !this.addressForm.ward) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng điền đầy đủ thông tin địa chỉ.'
      });
      return;
    }

    const addressData = {
      fullName: this.addressForm.fullName,
      phone: this.addressForm.phone,
      isDefault: this.addressForm.default,
      street: this.addressForm.street,
      ward: this.addressForm.wardName,
      district: this.addressForm.districtName,
      province: this.addressForm.provinceName
    };

    if (this.editingAddress && this.selectedAddress) {
      this.shippingAddressService.updateAddress(this.addressForm.id, addressData).subscribe({
        next: (response) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Thành công',
            detail: 'Cập nhật địa chỉ thành công.'
          });
          this.loadAddresses();
          this.showAddressDialog = false;
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không thể cập nhật địa chỉ. ' + err.message
          });
        }
      });
    } else {
      this.shippingAddressService.createAddress(addressData).subscribe({
        next: (response) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Thành công',
            detail: 'Thêm địa chỉ mới thành công.'
          });
          this.loadAddresses();
          this.showAddressDialog = false;
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Lỗi',
            detail: 'Không thể thêm địa chỉ. ' + err.message
          });
        }
      });
    }
  }

  deleteAddress(address: ShippingAddressResponse) {
    this.confirmationService.confirm({
      message: 'Bạn có chắc chắn muốn xóa địa chỉ này?',
      header: 'Xác nhận xóa',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.shippingAddressService.deleteAddress(address.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Thành công',
              detail: 'Địa chỉ đã được xóa.'
            });
            this.loadAddresses();
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Lỗi',
              detail: 'Không thể xóa địa chỉ. ' + err.message
            });
          }
        });
      }
    });
  }

  setDefaultAddress(address: ShippingAddressResponse) {
    const addressData = {
      fullName: address.fullName,
      phone: address.phoneNumber,
      isDefault: true,
      street: address.street || '',
      ward: address.ward || '',
      district: address.district || '',
      province: address.province || ''
    };

    this.shippingAddressService.updateAddress(address.id, addressData).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Đã thiết lập địa chỉ mặc định.'
        });
        this.loadAddresses();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Không thể thiết lập địa chỉ mặc định. ' + err.message
        });
      }
    });
  }
}