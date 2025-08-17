import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule, 
    ButtonModule, 
    InputTextModule, 
    PasswordModule,
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="bg-surface-50 flex items-center justify-center min-h-screen overflow-hidden">
      <div class="flex flex-col items-center justify-center">
        <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
          <div class="w-full bg-surface-0 py-20 px-8 sm:px-20" style="border-radius: 53px">
            <div class="text-center mb-8">
              <div class="text-surface-900 text-3xl font-medium mb-4">Đặt lại mật khẩu</div>
              <span class="text-muted-color font-medium">Nhập mật khẩu mới của bạn</span>
            </div>

            <div *ngIf="tokenInvalid" class="text-center">
              <div class="text-red-500 mb-4">
                <i class="pi pi-times-circle text-4xl mb-3" style="display: block;"></i>
                Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.
              </div>
              <p class="mb-4">Vui lòng thử lại hoặc yêu cầu liên kết đặt lại mật khẩu mới.</p>
              <div class="mt-4">
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/forgot-password">Quên mật khẩu</a>
              </div>
            </div>

            <form [formGroup]="resetPasswordForm" (ngSubmit)="onSubmit()" *ngIf="!tokenInvalid && !resetSuccess">
              <div class="mb-4">
                <label for="password" class="block text-surface-900 font-medium text-xl mb-2">Mật khẩu mới</label>
                <p-password id="password" formControlName="password" placeholder="Mật khẩu mới" [toggleMask]="true" class="w-full"></p-password>
                <small *ngIf="resetPasswordForm.get('password')?.invalid && resetPasswordForm.get('password')?.touched" class="text-red-500">
                  Mật khẩu phải có ít nhất 6 ký tự
                </small>
              </div>

              <div class="mb-6">
                <label for="confirmPassword" class="block text-surface-900 font-medium text-xl mb-2">Xác nhận mật khẩu</label>
                <p-password id="confirmPassword" formControlName="confirmPassword" placeholder="Xác nhận mật khẩu" [toggleMask]="true" class="w-full" [feedback]="false"></p-password>
                <small *ngIf="resetPasswordForm.hasError('passwordMismatch') && resetPasswordForm.get('confirmPassword')?.touched" class="text-red-500">
                  Mật khẩu xác nhận không khớp
                </small>
              </div>
              
              <div *ngIf="errorMessage" class="text-red-500 mb-4 text-center">
                {{ errorMessage }}
              </div>
              
              <p-button type="submit" label="Đặt lại mật khẩu" styleClass="w-full" [disabled]="resetPasswordForm.invalid || isLoading"></p-button>
            </form>

            <div *ngIf="resetSuccess" class="text-center">
              <div class="text-surface-900 mb-4">
                <i class="pi pi-check-circle text-4xl text-primary mb-3" style="display: block;"></i>
                Đặt lại mật khẩu thành công!
              </div>
              <p class="mb-4">Mật khẩu của bạn đã được cập nhật. Bạn có thể đăng nhập bằng mật khẩu mới.</p>
              <div class="mt-4">
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/login">Đăng nhập</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .p-password.w-full {
      width: 100%;
      display: block;
    }

    .p-password.w-full .p-inputtext {
      width: 100% !important; 
    }

    /* Đảm bảo trường input và p-password có cùng kích thước */
    :host ::ng-deep .p-password,
    :host ::ng-deep .p-inputtext {
      width: 100%;
      box-sizing: border-box;
    }

    /* Căn chỉnh nút toggle password */
    :host ::ng-deep .p-password .p-password-input {
      width: 100%;
    }

    .p-password-toggle-mask {
      flex-shrink: 0;
    }
  `,
  providers: [MessageService, AuthService],
})
export class ResetPassword implements OnInit {
  resetPasswordForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  tokenInvalid = false;
  resetSuccess = false;
  token: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.resetPasswordForm = this.formBuilder.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.passwordMatchValidator
    });

    // Lấy token từ URL
    this.route.params.subscribe(params => {
      this.token = params['token'];
      
      if (!this.token) {
        this.tokenInvalid = true;
        return;
      }

      // Xác thực token
      this.verifyToken();
    });
  }

  // Validator kiểm tra mật khẩu xác nhận
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (password === confirmPassword) {
      return null;
    }
    
    return { passwordMismatch: true };
  }

  // Xác thực token từ đường dẫn
  verifyToken(): void {
    this.isLoading = true;
    
    this.authService.verifyResetToken(this.token).subscribe({
      next: () => {
        this.isLoading = false;
        // Token hợp lệ, cho phép đặt lại mật khẩu
      },
      error: () => {
        this.isLoading = false;
        this.tokenInvalid = true;
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Lỗi', 
          detail: 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.' 
        });
      }
    });
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { password } = this.resetPasswordForm.value;

    this.authService.resetPassword(this.token, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.resetSuccess = true;
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Thành công', 
          detail: 'Đặt lại mật khẩu thành công!' 
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Có lỗi xảy ra. Vui lòng thử lại.';
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Lỗi', 
          detail: this.errorMessage 
        });
      }
    });
  }
}