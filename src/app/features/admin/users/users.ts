import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, Navbar, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  users: any[] = [];
  filteredUsers: any[] = [];
  isLoading = true;
  searchQuery = '';
  selectedRole = '';

  roles = ['Customer', 'Seller', 'Logistics', 'Ops', 'Admin'];

  private apiUrl = 'https://localhost:7123/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    console.log('Calling API: auth/users')
    this.http.get<any[]>(`${this.apiUrl}/auth/users`)
      .subscribe({
        next: (data) => {
          console.log('Users response', data)
          this.users = data;
          this.filteredUsers = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => { 
          console.log('Users error:', err.status, err.message);
          this.isLoading = false; }
      });
  }

  applyFilter(): void {
    let result = [...this.users];
    if (this.searchQuery.trim()) {
      result = result.filter(u =>
        u.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    if (this.selectedRole) {
      result = result.filter(u =>
        u.role.toLowerCase() === this.selectedRole.toLowerCase()
      );
    }
    this.filteredUsers = result;
  }

  clearFilter(): void {
    this.searchQuery = '';
    this.selectedRole = '';
    this.filteredUsers = [...this.users];
  }

 deleteUser(userId: number): void {
  if (!confirm('Are you sure you want to delete this user?')) return;
  this.http.delete(
    `${this.apiUrl}/auth/users/${userId}`,
    { observe: 'response' }   // ← tells Angular to accept any 2xx
  ).subscribe({
    next: () => {
      this.users = this.users.filter(u => u.userID !== userId);
      this.filteredUsers = this.filteredUsers.filter(u => u.userID !== userId);
      this.cdr.detectChanges();
    },
    error: (err) => {
      // If status is 200 or 204, it was actually successful
      if (err.status === 200 || err.status === 204) {
        this.users = this.users.filter(u => u.userID !== userId);
        this.filteredUsers = this.filteredUsers.filter(u => u.userID !== userId);
        this.cdr.detectChanges();
      } else {
        alert('Failed to delete user.');
      }
    }
  });
}
  getRoleBadgeColor(role: string): string {
    const colors: any = {
      'Admin': '#7c3aed',
      'Seller': '#0284c7',
      'Customer': '#16a34a',
      'Logistics': '#ea580c',
      'Ops': '#db2777'
    };
    return colors[role] || '#64748b';
  }

  getRoleIcon(role: string): string {
    const icons: any = {
      'Admin': '⚙️',
      'Seller': '🏪',
      'Customer': '🛍️',
      'Logistics': '🚚',
      'Ops': '📊'
    };
    return icons[role] || '👤';
  }
}


