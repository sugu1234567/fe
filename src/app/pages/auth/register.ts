import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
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
              <div class="text-surface-900 text-3xl font-medium mb-4">Đăng ký</div>
              <span class="text-muted-color font-medium">Tạo tài khoản mới</span>
            </div>

            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
              <div class="mb-4">
                <label for="fullName" class="block text-surface-900 text-xl font-medium mb-2">Họ và tên</label>
                <input pInputText id="fullName" type="text" formControlName="fullName" placeholder="Họ và tên" class="w-full" />
                <small *ngIf="registerForm.get('fullName')?.invalid && registerForm.get('fullName')?.touched" class="text-red-500">
                  Họ và tên là bắt buộc
                </small>
              </div>

              <div class="mb-4">
                <label for="email" class="block text-surface-900 text-xl font-medium mb-2">Email</label>
                <input pInputText id="email" type="text" formControlName="email" placeholder="Địa chỉ email" class="w-full" />
                <small *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched" class="text-red-500">
                  Email là bắt buộc và phải hợp lệ
                </small>
              </div>

              <div class="mb-4">
                <label for="phone" class="block text-surface-900 text-xl font-medium mb-2">Số điện thoại</label>
                <input pInputText id="phone" type="text" formControlName="phone" placeholder="Số điện thoại" class="w-full" />
                <small *ngIf="registerForm.get('phone')?.invalid && registerForm.get('phone')?.touched" class="text-red-500">
                  Số điện thoại là bắt buộc
                </small>
              </div>

              <div class="mb-4">
                <label for="password" class="block text-surface-900 font-medium text-xl mb-2">Mật khẩu</label>
                <p-password id="password" formControlName="password" placeholder="Mật khẩu" [toggleMask]="true" class="w-full"></p-password>
                <small *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched" class="text-red-500">
                  Mật khẩu phải có ít nhất 6 ký tự
                </small>
              </div>

              <div class="mb-6">
                <label for="confirmPassword" class="block text-surface-900 font-medium text-xl mb-2">Xác nhận mật khẩu</label>
                <p-password id="confirmPassword" formControlName="confirmPassword" placeholder="Xác nhận mật khẩu" [toggleMask]="true" class="w-full" [feedback]="false"></p-password>
                <small *ngIf="registerForm.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched" class="text-red-500">
                  Mật khẩu xác nhận không khớp
                </small>
              </div>
              
              <div *ngIf="errorMessage" class="text-red-500 mb-4 text-center">
                {{ errorMessage }}
              </div>
              
              <p-button type="submit" label="Đăng ký" styleClass="w-full" [disabled]="registerForm.invalid || isLoading"></p-button>
              
              <div class="text-center mt-4">
                <span>Đã có tài khoản? </span>
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/login">Đăng nhập</a>
              </div>
            </form>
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
export class Register implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.registerForm = this.formBuilder.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.passwordMatchValidator
    });

    // Kiểm tra nếu người dùng đã đăng nhập thì chuyển hướng
    if (this.authService.isLoggedIn()) {
      this.redirectBasedOnRole();
    }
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

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { fullName, email, phone, password } = this.registerForm.value;
    const userData = {
      fullName,
      email,
      phone,
      password
    };

    this.authService.register(userData).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Thành công', 
          detail: 'Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.' 
        });
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Đăng ký thất bại. Vui lòng thử lại.';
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