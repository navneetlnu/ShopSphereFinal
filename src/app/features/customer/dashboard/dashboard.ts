import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';
 
@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Dashboard implements OnInit {
 
  notifications: any[] = [];
  isLoading: boolean = false;
 
  private apiUrl = 'https://localhost:7123/api';
 
  constructor(
    private http: HttpClient,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    const userId = this.authService.getUserID();
    if (userId && userId > 0) {
      this.loadNotifications(userId);
    }
  }
 
  loadNotifications(userId: number): void {
    this.http.get<any[]>(
      `${this.apiUrl}/notifications`
    )
    .pipe(
      catchError(() => of([]))
    )
    .subscribe((data: any) => {
      this.notifications = Array.isArray(data) ? data.slice(0, 5) : [];
      this.cdr.markForCheck();
    });
  }
}