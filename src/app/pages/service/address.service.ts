import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ShippingAddressResponse {
  id: string;
  userId: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  street: string;
  ward: string;
  district: string;
  province: string;
  default: boolean;
}

export interface APIResponse<T> {
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class ShippingAddressService {
  private apiUrl = `${environment.apiUrl}/api/v1/shipping-addresses`;

  constructor(private http: HttpClient) { }

  getAllAddresses(): Observable<APIResponse<ShippingAddressResponse[]>> {
    return this.http.get<APIResponse<ShippingAddressResponse[]>>(this.apiUrl);
  }

  createAddress(address: {
    fullName: string;
    phone: string;
    isDefault: boolean;
    street: string;
    ward: string;
    district: string;
    province: string;
  }): Observable<APIResponse<ShippingAddressResponse>> {
    return this.http.post<APIResponse<ShippingAddressResponse>>(this.apiUrl, address);
  }

  updateAddress(id: string, address: {
    fullName: string;
    phone: string;
    isDefault: boolean;
    street: string;
    ward: string;
    district: string;
    province: string;
  }): Observable<APIResponse<ShippingAddressResponse>> {
    return this.http.put<APIResponse<ShippingAddressResponse>>(`${this.apiUrl}/${id}`, address);
  }

  deleteAddress(id: string): Observable<APIResponse<void>> {
    return this.http.delete<APIResponse<void>>(`${this.apiUrl}/${id}`);
  }
}