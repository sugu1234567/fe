import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Province {
  code: number;
  name: string;
  name_en: string;
  full_name: string;
  full_name_en: string;
  code_name: string;
}

export interface District {
  code: number;
  name: string;
  name_en: string;
  full_name: string;
  full_name_en: string;
  code_name: string;
  province_code: number;
}

export interface Ward {
  code: number;
  name: string;
  name_en: string;
  full_name: string;
  full_name_en: string;
  code_name: string;
  district_code: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProvinceService {
  private apiUrl = 'https://provinces.open-api.vn/api';

  constructor() { }

  getProvinces(): Observable<Province[]> {
    return from(
      fetch(`${this.apiUrl}/p/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
    ).pipe(
      catchError(error => {
        console.error('Error fetching provinces:', error);
        throw error;
      })
    );
  }

  getDistrictsByProvince(provinceCode: number): Observable<District[]> {
    return from(
      fetch(`${this.apiUrl}/p/${provinceCode}?depth=2`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
    ).pipe(
      map((response: any) => response.districts || []),
      catchError(error => {
        console.error('Error fetching districts:', error);
        throw error;
      })
    );
  }

  getWardsByDistrict(districtCode: number): Observable<Ward[]> {
    return from(
      fetch(`${this.apiUrl}/d/${districtCode}?depth=2`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
    ).pipe(
      map((response: any) => response.wards || []),
      catchError(error => {
        console.error('Error fetching wards:', error);
        throw error;
      })
    );
  }

  // Alternative: Direct promise-based methods (không dùng Observable)
  async getProvincesAsync(): Promise<Province[]> {
    try {
      const response = await fetch(`${this.apiUrl}/p/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching provinces:', error);
      throw error;
    }
  }

  async getDistrictsByProvinceAsync(provinceCode: number): Promise<District[]> {
    try {
      const response = await fetch(`${this.apiUrl}/p/${provinceCode}?depth=2`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.districts || [];
    } catch (error) {
      console.error('Error fetching districts:', error);
      throw error;
    }
  }

  async getWardsByDistrictAsync(districtCode: number): Promise<Ward[]> {
    try {
      const response = await fetch(`${this.apiUrl}/d/${districtCode}?depth=2`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.wards || [];
    } catch (error) {
      console.error('Error fetching wards:', error);
      throw error;
    }
  }
}