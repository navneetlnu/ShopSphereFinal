import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-seller-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class Inventory implements OnInit {

  inventories: any[] = [];
  isLoading = true;
  editingId: number | null = null;
  editQty: number = 0;
  editThreshold: number = 0;
  updateMessage = '';

  private apiUrl = 'https://localhost:7123/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.isLoading = true;
    this.http.get<any[]>(`${this.apiUrl}/inventory`)
    .pipe(catchError(() => of([])))
    .subscribe((data: any) => {
        this.inventories = Array.isArray(data) ? data: [];
        this.isLoading = false;
        this.cdr.detectChanges();
      });
        // error: () => { this.isLoading = false; }
      
  }

  startEdit(inv: any): void {
    this.editingId = inv.inventoryID ?? inv.InventoryID;
    this.editQty = (inv.availableQuantity ?? inv.AvailableQuantity) ?? 0;
    this.editThreshold = (inv.reorderThreshold ?? inv.ReorderThreshold) ?? 0;
  }

  cancelEdit(): void {
    this.editingId = null;
  }

  saveEdit(inventoryID: number): void {
  // Backend InventoryDTO fields: AvailableQuantity, ReorderThreshold
  const payload = {
    availableQuantity: this.editQty,
    reorderThreshold: this.editThreshold
  };
 
  this.http.put(`${this.apiUrl}/inventory/${inventoryID}`, payload)
    .subscribe({
      next: () => {
        const inv = this.inventories.find(i =>
          (i.inventoryID ?? i.InventoryID) === inventoryID
        );
        if (inv) {
          inv.availableQuantity = this.editQty;
          inv.reorderThreshold = this.editThreshold;
        }
        this.editingId = null;
        this.updateMessage = 'Inventory updated successfully!';
        setTimeout(() => this.updateMessage = '', 2500);
      },
      error: (err) => {
        alert(err.error?.message || 'Update failed.');
      }
    });
}

  getStockStatus(inv: any): string {
  const qty = (inv.availableQuantity ?? inv.AvailableQuantity) ?? 0;
  const threshold = (inv.reorderThreshold ?? inv.ReorderThreshold) ?? 0;
  if (qty === 0) return 'Out of Stock';
  if (qty <= threshold) return 'Low Stock';
  return 'In Stock';
}
 
getStockColor(inv: any): string {
  const status = this.getStockStatus(inv);
  if (status === 'Out of Stock') return '#dc2626';
  if (status === 'Low Stock') return '#d97706';
  return '#16a34a';
}
}


