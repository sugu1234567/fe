import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule, 
    ButtonModule, 
    CheckboxModule, 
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
              <div class="text-surface-900 text-3xl font-medium mb-4">Đăng nhập</div>
              <span class="text-muted-color font-medium">Đăng nhập để tiếp tục</span>
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <div class="mb-4">
                <label for="email" class="block text-surface-900 text-xl font-medium mb-2">Email</label>
                <input pInputText id="email" type="text" formControlName="email" placeholder="Địa chỉ email" class="w-full" />
                <small *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" class="text-red-500">
                  Email là bắt buộc và phải hợp lệ
                </small>
              </div>

              <div class="mb-4">
                <label for="password" class="block text-surface-900 font-medium text-xl mb-2">Mật khẩu</label>
                <p-password id="password" formControlName="password" placeholder="Mật khẩu" [toggleMask]="true" class="w-full" [feedback]="false"></p-password>
                <small *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched" class="text-red-500">
                  Mật khẩu là bắt buộc
                </small>
              </div>

              <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                <div class="flex items-center">
                  <p-checkbox formControlName="rememberMe" binary class="mr-2"></p-checkbox>
                  <label>Ghi nhớ đăng nhập</label>
                </div>
                <a class="font-medium no-underline ml-2 text-right cursor-pointer text-primary" routerLink="/forgot-password">Quên mật khẩu?</a>
              </div>
              
              <div *ngIf="errorMessage" class="text-red-500 mb-4 text-center">
                {{ errorMessage }}
              </div>
              
              <p-button type="submit" label="Đăng nhập" styleClass="w-full" [disabled]="loginForm.invalid || isLoading"></p-button>
              
              <div class="text-center mt-4">
                <span>Chưa có tài khoản? </span>
                <a class="font-medium no-underline cursor-pointer text-primary" routerLink="/register">Đăng ký</a>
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

    :host ::ng-deep .p-password,
    :host ::ng-deep .p-inputtext {
      width: 100%;
      box-sizing: border-box;
    }

    :host ::ng-deep .p-password .p-password-input {
      width: 100%;
    }

    .p-password-toggle-mask {
      flex-shrink: 0;
    }
  `,
  providers: [MessageService, AuthService],
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  returnUrl: string = '/';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false]
    });

    // Lấy returnUrl nếu có
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    // Kiểm tra nếu người dùng đã đăng nhập thì chuyển hướng
    if (this.authService.isLoggedIn()) {
      this.redirectBasedOnRole();
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.messageService.add({ severity: 'success', summary: 'Thành công', detail: 'Đăng nhập thành công!' });
        this.redirectBasedOnRole();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin đăng nhập.';
        this.messageService.add({ severity: 'error', summary: 'Lỗi', detail: this.errorMessage });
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
          this.router.navigate([this.returnUrl]);
        }
      },
      error: () => {
        // Nếu không lấy được role, chuyển về trang mặc định
        this.router.navigate(['/homes']);
      }
    });
  }
}