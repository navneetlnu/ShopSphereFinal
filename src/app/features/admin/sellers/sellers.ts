import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';

@Component({
  selector: 'app-admin-sellers',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './sellers.html',
  styleUrl: './sellers.css'
})
export class Sellers implements OnInit {

  sellers: any[] = [];
  filteredSellers: any[] = [];
  isLoading = true;
  searchQuery = '';
  selectedStatus = '';

  private apiUrl = 'https://localhost:7123/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadSellers();
  }

  loadSellers(): void {
    console.log('calling API: seller/all')

    this.http.get<any[]>(`${this.apiUrl}/seller/all`)
      .subscribe({
        next: (data) => {
          console.log('Seller response:', data);
          this.sellers = data;
          this.filteredSellers = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => { 
          console.log('Seller error:', err);
          this.isLoading = false;
          this.cdr.detectChanges(); }
      });
  }

  applyFilter(): void {
    let result = [...this.sellers];
    if (this.searchQuery.trim()) {
      result = result.filter(s =>
        s.storeName.toLowerCase()
          .includes(this.searchQuery.toLowerCase())
      );
    }
    if (this.selectedStatus) {
      result = result.filter(s =>
        s.complianceStatus === this.selectedStatus
      );
    }
    this.filteredSellers = result;
  }

  clearFilter(): void {
    this.searchQuery = '';
    this.selectedStatus = '';
    this.filteredSellers = [...this.sellers];
  }

  updateStatus(sellerId: number, status: string): void {
    this.http.put(
      `${this.apiUrl}/seller/${sellerId}/status`,
      JSON.stringify(status),
      { headers: { 'Content-Type': 'application/json' } }
    ).subscribe({
      next: () => {
        const seller = this.sellers.find(
          s => s.sellerID === sellerId
        );
        if (seller) seller.complianceStatus = status;
        this.applyFilter();
      },
      error: () => alert('Failed to update status.')
    });
  }

  getStatusColor(status: string): string {
    const colors: any = {
      'Approved': '#16a34a',
      'Pending': '#d97706',
      'Suspended': '#dc2626'
    };
    return colors[status] || '#64748b';
  }

  getCount(status: string): number {
    return this.sellers.filter(
      s => s.complianceStatus === status
    ).length;
  }
}

