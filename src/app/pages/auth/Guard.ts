import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { tap, catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { AuthService } from '../service/auth.service';

// Guard duy nhất xử lý cả auth và role
export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    
    // Xác định role cần có từ route data
    const requiredRole = route.data['requiredRole'];
    
    // Kiểm tra nếu đã đăng nhập chưa
    if (!authService.isLoggedIn()) {
        // Chưa đăng nhập, chuyển hướng đến trang đăng nhập
        router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
        return of(false);
    }
    
    // Đã đăng nhập, kiểm tra token và role
    return authService.getUserInfo().pipe(
        map(userData => {
            // Nếu không yêu cầu role cụ thể, cho phép truy cập
            if (!requiredRole) {
                return true;
            }
            
            // Lấy role từ response
            const userRole = userData?.role;
            
            // Kiểm tra role khớp với yêu cầu
            if (userRole === requiredRole) {
                return true;
            }
            
            // Chuyển hướng dựa trên role thực tế của người dùng
            if (userRole === 'ADMIN') {
                router.navigate(['/']); // Admin về dashboard
                return false;
            } else if (userRole === 'CUSTOMER') {
                router.navigate(['/homes']); // Customer về trang chủ
                return false;
            }
            
            // Mặc định về login nếu không xác định được role
            router.navigate(['/login']);
            return false;
        }),
        catchError(error => {
            console.error('Auth guard error:', error);
            // Lỗi xảy ra (token hết hạn hoặc không hợp lệ)
            // Thử refresh token trước khi logout
            return authService.refreshToken().pipe(
                map(() => true), // Refresh thành công
                catchError(() => {
                    // Refresh thất bại mới logout
                    authService.logout().subscribe();
                    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
                    return of(false);
                })
            );
        })
    );
};