import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
 
@Component({
  selector: 'app-ops-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
 
  private apiUrl = 'https://localhost:7123/api';
 
  // Active tab
  activeTab: 'summary' | 'orders' | 'returns' | 'disputes' = 'summary';
 
  // Summary stats
  summary: any = null;
  isLoadingSummary = true;
 
  // Orders
  orders: any[] = [];
  isLoadingOrders = false;
  orderStatusFilter = '';
 
  // Returns
  returns: any[] = [];
  isLoadingReturns = false;
  updatingReturnId: number | null = null;
 
  // Disputes
  disputes: any[] = [];
  isLoadingDisputes = false;
  updatingDisputeId: number | null = null;
 
  constructor(
    public authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    this.loadSummary();
  }
 
  switchTab(tab: 'summary' | 'orders' | 'returns' | 'disputes'): void {
    this.activeTab = tab;
    if (tab === 'orders' && this.orders.length === 0) this.loadOrders();
    if (tab === 'returns' && this.returns.length === 0) this.loadReturns();
    if (tab === 'disputes' && this.disputes.length === 0) this.loadDisputes();
  }
 
  // ===== SUMMARY =====
  loadSummary(): void {
    this.isLoadingSummary = true;
    // GET /api/ops/summary
    this.http.get<any>(`${this.apiUrl}/ops/summary`)
      .pipe(catchError(() => of(null)))
      .subscribe((data: any) => {
        this.summary = data;
        this.isLoadingSummary = false;
        this.cdr.detectChanges();
      });
  }
 
  // ===== ORDERS =====
  loadOrders(): void {
    this.isLoadingOrders = true;
    const url = this.orderStatusFilter
      ? `${this.apiUrl}/ops/orders/status/${this.orderStatusFilter}`
      : `${this.apiUrl}/ops/orders`;
 
    this.http.get<any[]>(url)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.orders = Array.isArray(data) ? data : [];
        this.isLoadingOrders = false;
        this.cdr.detectChanges();
      });
  }
 
  filterOrders(): void {
    this.loadOrders();
  }
 
  updateOrderStatus(orderId: number, status: string): void {
    // PUT /api/ops/orders/{id}/status
    this.http.put(
      `${this.apiUrl}/ops/orders/${orderId}/status`,
      JSON.stringify(status),
      { headers: { 'Content-Type': 'application/json' } }
    ).subscribe({
      next: () => {
        const o = this.orders.find(x => x.orderID === orderId);
        if (o) o.status = status;
        this.cdr.detectChanges();
      },
      error: (err) => alert(err.error?.message || 'Failed to update order status.')
    });
  }
 
  // ===== RETURNS =====
  loadReturns(): void {
    this.isLoadingReturns = true;
    // GET /api/ops/returns
    this.http.get<any[]>(`${this.apiUrl}/ops/returns`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.returns = Array.isArray(data) ? data : [];
        this.isLoadingReturns = false;
        this.cdr.detectChanges();
      });
  }
 
  updateReturnStatus(returnId: number, status: string): void {
    this.updatingReturnId = returnId;
    // PUT /api/ops/returns/{id}/status
    this.http.put(
      `${this.apiUrl}/ops/returns/${returnId}/status`,
      JSON.stringify(status),
      { headers: { 'Content-Type': 'application/json' } }
    ).subscribe({
      next: () => {
        this.updatingReturnId = null;
        const r = this.returns.find(x => x.returnID === returnId);
        if (r) r.status = status;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.updatingReturnId = null;
        alert(err.error?.message || 'Failed to update return status.');
      }
    });
  }
 
  // ===== DISPUTES =====
  loadDisputes(): void {
    this.isLoadingDisputes = true;
    // GET /api/ops/disputes
    this.http.get<any[]>(`${this.apiUrl}/ops/disputes`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.disputes = Array.isArray(data) ? data : [];
        this.isLoadingDisputes = false;
        this.cdr.detectChanges();
      });
  }
 
  updateDisputeStatus(disputeId: number, status: string): void {
    this.updatingDisputeId = disputeId;
    // PUT /api/ops/disputes/{id}
    this.http.put(
      `${this.apiUrl}/ops/disputes/${disputeId}`,
      { status }
    ).subscribe({
      next: () => {
        this.updatingDisputeId = null;
        const d = this.disputes.find(x => x.disputeID === disputeId);
        if (d) d.status = status;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.updatingDisputeId = null;
        alert(err.error?.message || 'Failed to update dispute.');
      }
    });
  }
 
  // ===== HELPERS =====
  getOrderStatusColor(s: string): string {
    const m: any = {
      'Placed': '#f59e0b', 'Confirmed': '#3b82f6',
      'Packed': '#8b5cf6', 'Shipped': '#0284c7',
      'Delivered': '#16a34a', 'Cancelled': '#ef4444'
    };
    return m[s] || '#64748b';
  }
 
  getOrderStatusBg(s: string): string {
    const m: any = {
      'Placed': '#fef3c7', 'Confirmed': '#dbeafe',
      'Packed': '#ede9fe', 'Shipped': '#e0f2fe',
      'Delivered': '#dcfce7', 'Cancelled': '#fee2e2'
    };
    return m[s] || '#f1f5f9';
  }
 
  getReturnStatusColor(s: string): string {
    const m: any = {
      'Pending': '#f59e0b', 'Approved': '#16a34a',
      'Rejected': '#ef4444', 'Processed': '#0284c7'
    };
    return m[s] || '#64748b';
  }
 
  getDisputeStatusColor(s: string): string {
    const m: any = {
      'Open': '#ef4444', 'Resolved': '#16a34a', 'Closed': '#64748b'
    };
    return m[s] || '#64748b';
  }
}