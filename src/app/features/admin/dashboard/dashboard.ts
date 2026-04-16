import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  summary: any = null;
  isLoading = true;

  constructor(
    private http: HttpClient,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.http.get('https://localhost:7123/api/analytics/dashboard')
      .subscribe({
        next: (data) => {
          this.summary = data;
          this.isLoading = false;
        },
        error: (err) => { 
          console.log('Analytics error:', err);

          this.summary = {
            totalOrders: 0,
            totalSellers: 0,
            totalProducts: 0,
            totalRevenue: 0,
            pendingReturns: 0,
            openDisputes: 0
          }

          this.isLoading = false; }
      });
  }
}
