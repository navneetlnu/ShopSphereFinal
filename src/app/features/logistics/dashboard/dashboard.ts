import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
 
@Component({
  selector: 'app-logistics-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
 
  private apiUrl = 'https://localhost:7123/api';
 
  // All shipments
  allShipments: any[] = [];
  filteredShipments: any[] = [];
  isLoading = true;
 
  // Stats
  totalShipments = 0;
  dispatchedCount = 0;
  inTransitCount = 0;
  deliveredCount = 0;
 
  // Filter
  selectedStatus = '';
 
  // Create shipment form
  showCreateForm = false;
  newOrderId = '';
  newCarrier = '';
  newTrackingNumber = '';
  isCreating = false;
  createSuccess = '';
  createError = '';
 
  // Update status
  updatingId: number | null = null;
 
  constructor(
    public authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    this.loadShipments();
  }
 
  loadShipments(): void {
    this.isLoading = true;
    // GET /api/logistics/shipments
    this.http.get<any[]>(`${this.apiUrl}/logistics/shipments`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.allShipments = Array.isArray(data) ? data : [];
        this.applyFilter();
        this.calculateStats();
        this.isLoading = false;
        this.cdr.detectChanges();
      });
  }
 
  calculateStats(): void {
    this.totalShipments = this.allShipments.length;
    this.dispatchedCount = this.allShipments.filter(
      s => s.status === 'Dispatched'
    ).length;
    this.inTransitCount = this.allShipments.filter(
      s => s.status === 'InTransit'
    ).length;
    this.deliveredCount = this.allShipments.filter(
      s => s.status === 'Delivered'
    ).length;
  }
 
  applyFilter(): void {
    if (!this.selectedStatus) {
      this.filteredShipments = [...this.allShipments];
    } else {
      this.filteredShipments = this.allShipments.filter(
        s => s.status === this.selectedStatus
      );
    }
  }
 
  onFilterChange(): void {
    this.applyFilter();
  }
 
  clearFilter(): void {
    this.selectedStatus = '';
    this.applyFilter();
  }
 
  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    this.newOrderId = '';
    this.newCarrier = '';
    this.newTrackingNumber = '';
    this.createSuccess = '';
    this.createError = '';
  }
 
  createShipment(): void {
    if (!this.newOrderId || !this.newCarrier || !this.newTrackingNumber) {
      this.createError = 'All fields are required.';
      return;
    }
 
    this.isCreating = true;
    this.createError = '';
 
    // POST /api/logistics/shipments
    // Body: { orderID, carrier, trackingNumber }
    this.http.post(`${this.apiUrl}/logistics/shipments`, {
      orderID: parseInt(this.newOrderId),
      carrier: this.newCarrier,
      trackingNumber: this.newTrackingNumber
    }).subscribe({
      next: () => {
        this.isCreating = false;
        this.createSuccess = 'Shipment created successfully!';
        this.newOrderId = '';
        this.newCarrier = '';
        this.newTrackingNumber = '';
        this.loadShipments();
        setTimeout(() => {
          this.createSuccess = '';
          this.showCreateForm = false;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        this.isCreating = false;
        this.createError = err.error?.message || 'Failed to create shipment.';
        this.cdr.detectChanges();
      }
    });
  }
 
  updateStatus(shipmentId: number, status: string): void {
    this.updatingId = shipmentId;
 
    // PUT /api/logistics/shipments/{id}/status
    // Body: { status, deliveryDate }
    const body: any = { status };
    if (status === 'Delivered') {
      body.deliveryDate = new Date().toISOString();
    }
 
    this.http.put(
      `${this.apiUrl}/logistics/shipments/${shipmentId}/status`,
      body
    ).subscribe({
      next: () => {
        this.updatingId = null;
        // Update locally
        const s = this.allShipments.find(
          x => (x.shipmentID ?? x.ShipmentID) === shipmentId
        );
        if (s) {
          s.status = status;
          if (status === 'Delivered') {
            s.deliveryDate = new Date().toISOString();
          }
        }
        this.calculateStats();
        this.applyFilter();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.updatingId = null;
        alert(err.error?.message || 'Failed to update status.');
      }
    });
  }
 
  getStatusColor(status: string): string {
    const map: any = {
      'Dispatched':  '#f59e0b',
      'InTransit':   '#3b82f6',
      'Delivered':   '#16a34a'
    };
    return map[status] || '#64748b';
  }
 
  getStatusBg(status: string): string {
    const map: any = {
      'Dispatched':  '#fef3c7',
      'InTransit':   '#dbeafe',
      'Delivered':   '#dcfce7'
    };
    return map[status] || '#f1f5f9';
  }
 
  getNextStatus(current: string): string {
    if (current === 'Dispatched') return 'InTransit';
    if (current === 'InTransit') return 'Delivered';
    return '';
  }
 
  getNextStatusLabel(current: string): string {
    if (current === 'Dispatched') return '🚚 Mark In Transit';
    if (current === 'InTransit') return '✅ Mark Delivered';
    return '';
  }
}