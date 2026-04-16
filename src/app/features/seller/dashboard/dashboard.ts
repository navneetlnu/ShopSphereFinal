import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
 
@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
 
  private apiUrl = 'https://localhost:7123/api';
 
  // Stats
  totalProducts = 0;
  totalOrders = 0;
  lowStockCount = 0;
  totalRevenue = 0;
 
  // Store Profile
  sellerInfo: any = null;
  isEditingProfile = false;
  gstNumber = '';
  storeName = '';
  isSavingProfile = false;
  profileSuccess = '';
  profileError = '';
 
  // Recent Orders
  recentOrders: any[] = [];
  isLoadingOrders = false;
 
  isLoading = true;
 
  constructor(
    public authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    this.loadSellerData();
  }
 
  loadSellerData(): void {
    const userId = this.authService.getUserID();
 
    // Load products count
    this.http.get<any[]>(`${this.apiUrl}/product`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.totalProducts = data.length;
        this.cdr.detectChanges();
      });
 
    // Load inventory for low stock count
    this.http.get<any[]>(`${this.apiUrl}/inventory`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any[]) => {
        this.lowStockCount = data.filter(
          (i: any) => i.availableQuantity <= i.reorderThreshold
        ).length;
        this.isLoading = false;
        this.cdr.detectChanges();
      });
 
    // Load seller profile info
    this.http.get<any[]>(`${this.apiUrl}/seller/all`)
      .pipe(catchError(() => of([])))
      .subscribe((sellers: any[]) => {
        const mySeller = sellers.find(
          (s: any) => s.userID === userId || s.UserID === userId
        );
        if (mySeller) {
          this.sellerInfo = mySeller;
          this.gstNumber = mySeller.gstNumber || mySeller.GSTNumber || '';
          this.storeName = mySeller.storeName || mySeller.StoreName || '';
        }
        this.cdr.detectChanges();
      });

    const user_Id = Number(localStorage.getItem('userId'));

    this.sellerInfo = {
      userId: user_Id,
      storeName: '',
      gstNumber: ''
    }
 
    // Load recent orders
    this.isLoadingOrders = true;
    this.http.get<any[]>(`${this.apiUrl}/orders/my-orders`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any) => {
        const orders = Array.isArray(data) ? data : (data?.data || []);
        this.recentOrders = orders.slice(0, 5);
        this.totalOrders = orders.length;
        this.totalRevenue = orders.reduce(
          (sum: number, o: any) => sum + (o.totalAmount || 0), 0
        );
        this.isLoadingOrders = false;
        this.cdr.detectChanges();
      });
  }
 
  toggleEditProfile(): void {
    this.isEditingProfile = !this.isEditingProfile;
    this.profileSuccess = '';
    this.profileError = '';
  }
  saveProfile(): void {
  if (!this.storeName.trim() || !this.gstNumber.trim()) {
    this.profileError = 'Store name and GST number are required.';
    return;
  }
 
  if (!this.sellerInfo) {
    this.profileError = 'Seller profile not loaded yet. Please refresh.';
    return;
  }
 
  const sellerId = this.sellerInfo.sellerID ?? this.sellerInfo.SellerID;
 
  if (!sellerId) {
    this.profileError = 'Seller ID not found. Please refresh the page.';
    return;
  }
 
  this.isSavingProfile = true;
  this.profileError = '';
 
  // PUT /api/seller/{sellerId}/profile
  // Body matches UpdateSellerProfileDTO: { storeName, gstNumber }
  this.http.put(
    `${this.apiUrl}/seller/${sellerId}/profile`,
    {
      storeName: this.storeName.trim(),
      gstNumber: this.gstNumber.trim()
    }
  ).subscribe({
    next: () => {
      this.isSavingProfile = false;
      this.profileSuccess = 'Profile updated successfully!';
      this.isEditingProfile = false;
      // Update local state immediately
      this.sellerInfo.storeName = this.storeName;
      this.sellerInfo.gstNumber = this.gstNumber;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.profileSuccess = '';
        this.cdr.detectChanges();
      }, 3000);
    },
    error: (err) => {
      this.isSavingProfile = false;
      if (err.status === 403) {
        this.profileError = 'You can only edit your own profile.';
      } else if (err.status === 404) {
        this.profileError = 'Seller not found. Please contact admin.';
      } else {
        this.profileError = err.error?.message || 'Failed to update profile.';
      }
      this.cdr.detectChanges();
    }
  });
  }
  getStatusColor(status: string): string {
    const map: any = {
      'Placed': '#f59e0b',
      'Confirmed': '#3b82f6',
      'Shipped': '#0284c7',
      'Delivered': '#16a34a',
      'Cancelled': '#ef4444'
    };
    return map[status] || '#64748b';
  }
 
  getStatusBg(status: string): string {
    const map: any = {
      'Placed': '#fef3c7',
      'Confirmed': '#dbeafe',
      'Shipped': '#e0f2fe',
      'Delivered': '#dcfce7',
      'Cancelled': '#fee2e2'
    };
    return map[status] || '#f1f5f9';
  }
}












