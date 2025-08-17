import { Injectable } from '@angular/core';
import { HttpClient, HttpRequest } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { catchError, switchMap, tap, finalize, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1';
  private refreshTokenInProgress = false;
  private refreshTokenSubject = new BehaviorSubject<any>(null);
  private currentUserSubject = new BehaviorSubject<any>(null);
  
  public currentUser$ = this.currentUserSubject.asObservable();
  private userRole: string | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    private messageService: MessageService
  ) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      const user = JSON.parse(userJson);
      this.currentUserSubject.next(user);
    }
  }

  // Login method
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap(response => {
          if (response && response.data) {
            this.storeUserData(response.data);
          }
        })
      );
  }

  // Register method
  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, userData);
  }

  // Get current authentication status
  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  // Get access token from storage
  getAccessToken(): string | null {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;
    
    const user = JSON.parse(userStr);
    return user?.access_token || null;
  }

  // Get refresh token from storage
  getRefreshToken(): string | null {
  try {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      console.warn('No user data in localStorage');
      return null;
    }
    
    const user = JSON.parse(userStr);
    const token = user?.refresh_token || user?.refreshToken || null;
    
    if (!token) {
      console.warn('No refresh token found in user data:', user);
    }
    
    return token;
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
}

  // Store user data in local storage
  private storeUserData(user: any) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  // Get current user info including role
  getUserInfo(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/auth/is_authenticated`)
      .pipe(
        tap(response => {
          if (response && response.data && response.data.role) {
            this.userRole = response.data.role;
            
            // Cập nhật thông tin user trong localStorage nếu cần
            const currentUser = this.currentUserSubject.value;
            if (currentUser && !currentUser.role) {
              currentUser.role = response.data.role;
              this.storeUserData(currentUser);
            }
          }
        }),
        map(response => response.data)
      );
  }

  // Lấy role của user
  getUserRole(): Observable<string | null> {
    // Nếu đã có role trong cache, trả về ngay
    if (this.userRole) {
      return of(this.userRole);
    }
    
    // Nếu chưa có, gọi API để lấy thông tin
    return this.getUserInfo().pipe(
      map(userData => userData?.role || null),
      catchError(() => of(null))
    );
  }

  // Kiểm tra role
  hasRole(role: string): Observable<boolean> {
    return this.getUserRole().pipe(
      map(userRole => userRole === role)
    );
  }

  // Kiểm tra xem user có phải là ADMIN không
  isAdmin(): Observable<boolean> {
    return this.hasRole('ADMIN');
  }

  // Kiểm tra xem user có phải là CUSTOMER không
  isCustomer(): Observable<boolean> {
    return this.hasRole('CUSTOMER');
  }

  // Logout
  logout(): Observable<any> {
    const token = this.getAccessToken();
    
    if (token) {
      return this.http.post<any>(`${this.apiUrl}/auth/logout`, { accessToken: token })
        .pipe(
          finalize(() => {
            this.clearAuthData();
            this.router.navigate(['/login']);
          })
        );
    } else {
      this.clearAuthData();
      this.router.navigate(['/login']);
      return of(null);
    }
  }

  // Clear auth data from storage
  private clearAuthData() {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.userRole = null;
  }

  // Refresh token
  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<any>(`${this.apiUrl}/auth/refresh`, { 
      refresh_token: refreshToken  // Đổi từ refreshToken thành refresh_token
    })
      .pipe(
        tap(response => {
          if (response && response.data) {
            this.storeUserData(response.data);
          }
        }),
        catchError(error => {
          console.error('Refresh token failed:', error);
          this.clearAuthData();
          this.router.navigate(['/login']);
          return throwError(() => error);
        })
      );
  }

  // Refresh token and retry failed request
  refreshTokenAndRetry(request: HttpRequest<any>): Observable<any> {
    if (this.refreshTokenInProgress) {
      // If refresh is in progress, wait for it to complete
      return this.refreshTokenSubject.pipe(
        switchMap(result => {
          if (result) {
            // If refresh succeeded, retry the original request
            return this.http.request(this.addTokenToRequest(request));
          }
          return throwError(() => new Error('Token refresh failed'));
        })
      );
    } else {
      this.refreshTokenInProgress = true;
      this.refreshTokenSubject.next(null);

      return this.refreshToken().pipe(
        switchMap(response => {
          this.refreshTokenInProgress = false;
          this.refreshTokenSubject.next(response);
          // Retry the original request with new token
          return this.http.request(this.addTokenToRequest(request));
        }),
        catchError(error => {
          this.refreshTokenInProgress = false;
          this.clearAuthData();
          this.router.navigate(['/login']);
          return throwError(() => error);
        })
      );
    }
  }

  // Add token to request
  private addTokenToRequest(request: HttpRequest<any>): HttpRequest<any> {
    const token = this.getAccessToken();
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // Reset password request
  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/password/forgot_password`, { email });
  }

  // Verify reset token
  verifyResetToken(token: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/password/verify_token/${token}`);
  }

  // Reset password with token
  resetPassword(resetToken: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/password/reset_password`, { 
      resetToken, 
      newPassword 
    });
  }

  // Change password (when logged in)
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/password/change_password`, {
      currentPassword,
      newPassword
    });
  }
}