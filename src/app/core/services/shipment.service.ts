import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ShipmentService {

  private apiUrl = 'https://localhost:7123/api';

  constructor(private http: HttpClient) {}

  /** Get shipment details for a specific order */
  getShipmentByOrder(orderId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/shipment/order/${orderId}`)
      .pipe(catchError(() => of(null)));
  }

  /** Get all shipments (logistics role) */
  getAllShipments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/shipment`)
      .pipe(catchError(() => of([])));
  }

  /** Update shipment status (logistics role) */
  updateShipmentStatus(shipmentId: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/shipment/${shipmentId}/status`,
      JSON.stringify(status),
      { headers: { 'Content-Type': 'application/json' } }
    ).pipe(catchError(() => of(null)));
  }

  /**
   * Maps order status → tracking steps for the UI timeline.
   * Returns array of step objects with label, done, icon, date
   */
  getTrackingSteps(order: any): any[] {
    const statusMap: Record<string, number> = {
      'Placed': 1,
      'Confirmed': 2,
      'Packed': 3,
      'Shipped': 4,
      'OutForDelivery': 5,
      'Delivered': 6,
      'Cancelled': 0,
      'Returned': 0
    };

    const current = statusMap[order.status] ?? 1;

    const steps = [
      { label: 'Order Placed',     icon: '📋', step: 1 },
      { label: 'Confirmed',        icon: '✅', step: 2 },
      { label: 'Packed',           icon: '📦', step: 3 },
      { label: 'Shipped',          icon: '🚚', step: 4 },
      { label: 'Out for Delivery', icon: '🛵', step: 5 },
      { label: 'Delivered',        icon: '🏠', step: 6 }
    ];

    // Cancelled / Returned — show special state
    if (order.status === 'Cancelled' || order.status === 'Returned') {
      return steps.map(s => ({ ...s, done: false, active: false, cancelled: true }));
    }

    return steps.map(s => ({
      ...s,
      done: s.step < current,
      active: s.step === current,
      cancelled: false
    }));
  }

  /** Estimated delivery string based on order date */
  getEstimatedDelivery(orderDate: string): string {
    if (!orderDate) return 'N/A';
    const d = new Date(orderDate);
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}

