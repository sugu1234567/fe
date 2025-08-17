import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    ReactiveFormsModule, 
    ButtonModule, 
    InputTextModule, 
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="bg-surface-50 flex items-center justify-center min-h-screen overflow-hidden">
      <div class="flex flex-col items-center justify-center">
        <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
          <div class="w-full bg-surface-0 py-20 px-8 sm:px-20" style="border-radius: 53px">
            <div class="text-center mb-8">
              <div class="text-surface-900 text-3xl font-medium mb-4">Quên mật khẩu</div>
              <span class="text-muted-color font-medium">Nhập email của bạn để đặt lại mật khẩu</span>
            </div>

            <form [formGroup]="forgotPasswordForm" (ngSubmit)="onSubmit()" *ngIf="!requestSent">
              <div class="mb-5">
                <label for="email" class="block text-surface-900 text-xl font-medium mb-2">Email</label>
                <input pInputText id="email" type="text" formControlName="email" placeholder="Địa chỉ email" class="w-full" />
                <small *ngIf="forgotPasswordForm.get('email')?.invalid && forgotPasswordForm.get('email')?.touched" class="text-red-500">
                  Email là bắt buộc và phải hợp lệ
                </small>
              </div>
              
              <div *ngIf="errorMessage" class="text-red-500 mb-4 text-center">
                {{ errorMessage }}
              </div>
              
              <p-button type="submit" label="Gửi yêu cầu đặt lại mật khẩu" styleClass="w-full" [disabled]="forgotPasswordForm.invalid || isLoading"></p-button>
              
              <div class="text-center mt-4">
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/login">Quay lại đăng nhập</a>
              </div>
            </form>

            <div *ngIf="requestSent" class="text-center">
              <div class="text-surface-900 mb-4">
                <i class="pi pi-check-circle text-4xl text-primary mb-3" style="display: block;"></i>
                Chúng tôi đã gửi email hướng dẫn đặt lại mật khẩu đến địa chỉ email của bạn.
              </div>
              <p class="mb-4">Vui lòng kiểm tra hộp thư đến của bạn và làm theo hướng dẫn để đặt lại mật khẩu.</p>
              <div class="mt-4">
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/login">Quay lại đăng nhập</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host ::ng-deep .p-inputtext {
      width: 100%;
      box-sizing: border-box;
    }
  `,
  providers: [MessageService, AuthService],
})
export class ForgotPassword implements OnInit {
  forgotPasswordForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  requestSent = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.forgotPasswordForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });

    // Kiểm tra nếu người dùng đã đăng nhập thì chuyển hướng
    if (this.authService.isLoggedIn()) {
      this.redirectBasedOnRole();
    }
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email } = this.forgotPasswordForm.value;

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.isLoading = false;
        this.requestSent = true;
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Thành công', 
          detail: 'Yêu cầu đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra email của bạn.' 
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Lỗi', 
          detail: this.errorMessage 
        });
      }
    });
  }

  // Chuyển hướng dựa trên role
  redirectBasedOnRole(): void {
    this.authService.getUserInfo().subscribe({
      next: (userData) => {
        const role = userData?.role;
        
        if (role === 'ADMIN') {
          this.router.navigate(['/']);
        } else if (role === 'CUSTOMER') {
          this.router.navigate(['/homes']);
        } else {
          // Nếu không có role cụ thể hoặc role khác
          this.router.navigate(['/homes']);
        }
      },
      error: () => {
        // Nếu không lấy được role, chuyển về trang mặc định
        this.router.navigate(['/homes']);
      }
    });
  }
}