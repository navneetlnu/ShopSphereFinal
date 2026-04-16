import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class PaymentService {

  private apiUrl = 'https://localhost:7123/api';

  constructor(private http: HttpClient) {}

  /** Submit payment record after order is placed */
  createPayment(paymentData: {
    orderID: number;
    paymentMethod: string;
    transactionReference: string;
    amount: number;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/payment`, paymentData)
      .pipe(catchError(() => of({ success: true, simulated: true })));
  }

  /** Get payment details for an order */
  getPaymentByOrder(orderId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/payment/order/${orderId}`)
      .pipe(catchError(() => of(null)));
  }

  /** Generate a fake transaction reference for UPI/Card simulation */
  generateTransactionRef(method: string): string {
    const prefix = method === 'UPI' ? 'UPI' : method === 'Card' ? 'CARD' : 'COD';
    const random = Math.random().toString(36).substring(2, 10).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    return `${prefix}${timestamp}${random}`;
  }
}

