import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
 
@Injectable({ providedIn: 'root' })
export class ProductService {
 
  private apiUrl = 'https://localhost:7123/api';
 
  constructor(private http: HttpClient) {}
 
  getAllProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/product`);
  }
 
  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/product/${id}`);
  }
 
  /**
   * Try /api/category first (standard REST).
   * Falls back to empty array silently if 404.
   */
  getAllCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/category`)
      .pipe(catchError(() =>
        // fallback: try the other common URL pattern
        this.http.get<any[]>(`${this.apiUrl}/product/categories`)
          .pipe(catchError(() => of([])))
      ));
  }
 
  createProduct(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/product`, data);
  }
}