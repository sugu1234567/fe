import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';

import { CartService, CartItemResponse, UpdateCartItemRequest } from '../../../../service/cart.service';
import { HeaderComponent } from '../../../home-layout/header/header.component';
import { FooterComponent } from '../../../home-layout/footer/footer.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    ToastModule,
    InputNumberModule,
    CardModule,
    TooltipModule,
    HeaderComponent,
    FooterComponent
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  providers: [MessageService]
})
export class CartComponent implements OnInit {
  cartItems: CartItemResponse[] = [];
  totalAmount: number = 0;
  isLoading: boolean = true;

  constructor(
    private cartService: CartService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.isLoading = true;
    this.cartService.getCart().subscribe({
      next: (response) => {
        this.cartItems = response.data.cartItems || [];
        this.totalAmount = response.data.totalAmount || 0;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi khi tải giỏ hàng:', error);
        this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể tải giỏ hàng' });
        this.isLoading = false;
      }
    });
  }

  increaseQuantity(item: CartItemResponse) {
    if (item.quantity < (item.stock || 99)) {
      const request: UpdateCartItemRequest = {
        quantity: item.quantity + 1
      };
      
      this.cartService.updateCartItem(item.productId, request).subscribe({
        next: (response) => {
          this.cartItems = response.data.cartItems || [];
          this.totalAmount = response.data.totalAmount || 0;
          this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã cập nhật số lượng' });
        },
        error: (error) => {
          console.error('Lỗi khi cập nhật số lượng:', error);
          this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không đủ số lượng' });
        }
      });
    }
  }

  decreaseQuantity(item: CartItemResponse) {
    if (item.quantity > 1) {
      const request: UpdateCartItemRequest = {
        quantity: item.quantity - 1
      };
      
      this.cartService.updateCartItem(item.productId, request).subscribe({
        next: (response) => {
          this.cartItems = response.data.cartItems || [];
          this.totalAmount = response.data.totalAmount || 0;
          this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã cập nhật số lượng' });
        },
        error: (error) => {
          console.error('Lỗi khi cập nhật số lượng:', error);
          this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể cập nhật số lượng' });
        }
      });
    }
  }

  removeItem(productId: string) {
    this.cartService.removeFromCart(productId).subscribe({
      next: (response) => {
        this.cartItems = response.data.cartItems || [];
        this.totalAmount = response.data.totalAmount || 0;
        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đã xóa sản phẩm khỏi giỏ hàng' });
      },
      error: (error) => {
        console.error('Lỗi khi xóa sản phẩm:', error);
        this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: 'Không thể xóa sản phẩm khỏi giỏ hàng' });
      }
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  }

  proceedToCheckout() {
    this.router.navigate(['/checkout'])
    // Có thể thay thế bằng navigation service hoặc router.navigate
  }
}