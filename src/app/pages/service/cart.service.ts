import { Product } from './product.service';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartItemResponse {
  cartItemId: string;
  productId: string;
  productName: string;
  imageUrl: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface CartResponse {
  cartItems: CartItemResponse[];
  totalAmount: number;
}

export interface APIResponse<T> {
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = `${environment.apiUrl}/api/v1/carts`;
  private cartItemsSubject = new BehaviorSubject<CartItemResponse[]>([]);
  cartItems$ = this.cartItemsSubject.asObservable();
  
  private totalAmountSubject = new BehaviorSubject<number>(0);
  totalAmount$ = this.totalAmountSubject.asObservable();

  constructor(private http: HttpClient) {
    // this.getCart().subscribe();
  }

  getCart(): Observable<APIResponse<CartResponse>> {
    return this.http.get<APIResponse<CartResponse>>(`${this.apiUrl}`).pipe(
      tap(response => {
        if (response && response.data) {
          this.cartItemsSubject.next(response.data.cartItems || []);
          this.totalAmountSubject.next(response.data.totalAmount || 0);
        }
      })
    );
  }

  addToCart(request: AddToCartRequest): Observable<APIResponse<CartResponse>> {
    return this.http.post<APIResponse<CartResponse>>(`${this.apiUrl}`, request).pipe(
      tap(response => {
        if (response && response.data) {
          this.cartItemsSubject.next(response.data.cartItems || []);
          this.totalAmountSubject.next(response.data.totalAmount || 0);
        }
      })
    );
  }

  updateCartItem(productId: string, request: UpdateCartItemRequest): Observable<APIResponse<CartResponse>> {
    return this.http.put<APIResponse<CartResponse>>(`${this.apiUrl}/${productId}`, request).pipe(
      tap(response => {
        if (response && response.data) {
          this.cartItemsSubject.next(response.data.cartItems || []);
          this.totalAmountSubject.next(response.data.totalAmount || 0);
        }
      })
    );
  }

  removeFromCart(productId: string): Observable<APIResponse<CartResponse>> {
    return this.http.delete<APIResponse<CartResponse>>(`${this.apiUrl}/${productId}`).pipe(
      tap(response => {
        if (response && response.data) {
          this.cartItemsSubject.next(response.data.cartItems || []);
          this.totalAmountSubject.next(response.data.totalAmount || 0);
        }
      })
    );
  }

  getCartItemsCount(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }
}