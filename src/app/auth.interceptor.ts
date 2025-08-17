import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { inject } from '@angular/core';
import { AuthService } from './pages/service/auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
    const authService = inject(AuthService);
    const router = inject(Router);
    
    // Danh sách các endpoint không cần token
    const publicEndpoints = [
        '/api/v1/auth/login',
        '/api/v1/auth/register',
        '/api/v1/auth/refresh',
        '/api/v1/password/forgot_password',
        '/api/v1/password/reset_password',
        '/api/v1/password/verify_token',
        '/api/v1/products', // API lấy sản phẩm công khai
        '/api/v1/categories', // API lấy danh mục công khai
        // Thêm các API công khai khác ở đây
    ];

    const isPublicUrl = publicEndpoints.some(endpoint => req.url.includes(endpoint));

    // Nếu là URL công khai, không cần thêm token
    if (isPublicUrl) {
        return next(req);
    }
    
    // Lấy token từ localStorage
    const token = authService.getAccessToken();
    
    // Tạo request với token nếu có
    if (token) {
        req = addTokenToRequest(req, token);
    } else {
        // Nếu không có token và không phải API công khai
        // Chỉ redirect nếu đang truy cập trang cần đăng nhập
        const currentUrl = router.url;
        const protectedPages = ['/profile', '/checkout', '/cart', '/admin'];
        
        if (protectedPages.some(page => currentUrl.includes(page))) {
            router.navigate(['/login']);
            return throwError(() => new Error('Cần đăng nhập để truy cập trang này'));
        }
        
        // Nếu không phải trang cần đăng nhập, tiếp tục request không có token
        return next(req);
    }
    
    // Gửi request và xử lý lỗi
    return next(req).pipe(
        catchError((error) => {
            // Nếu server trả về lỗi 401 Unauthorized
            if (error instanceof HttpErrorResponse && error.status === 401) {
                // Thử refresh token
                return handleUnauthorizedError(req, next, authService, router);
            }
            
            return throwError(() => error);
        })
    );
};

// Thêm token vào request header
function addTokenToRequest(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });
}

// Xử lý lỗi 401 và refresh token
function handleUnauthorizedError(request: HttpRequest<any>, next: HttpHandlerFn, authService: AuthService, router: Router): Observable<HttpEvent<any>> {
    // Kiểm tra xem có refresh token không
    const refreshToken = authService.getRefreshToken();
    
    if (!refreshToken) {
        // Nếu không có refresh token, chuyển hướng về trang đăng nhập
        authService.logout().subscribe();
        router.navigate(['/login']);
        return throwError(() => new Error('Refresh token không tồn tại. Vui lòng đăng nhập lại.'));
    }
    
    // Thực hiện refresh token
    return authService.refreshToken().pipe(
        switchMap(response => {
            // Refresh token thành công, thử lại request ban đầu với token mới
            const newToken = authService.getAccessToken();
            if (newToken) {
                const clonedReq = addTokenToRequest(request, newToken);
                return next(clonedReq);
            }
            return throwError(() => new Error('Không lấy được token mới'));
        }),
        catchError(error => {
            // Nếu refresh token thất bại, đăng xuất người dùng
            authService.logout().subscribe();
            router.navigate(['/login']);
            return throwError(() => error);
        })
    );
}