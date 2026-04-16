import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
 
@Injectable({ providedIn: 'root' })
export class NotificationService {
 
  private apiUrl = 'https://localhost:7123/api';
 
  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();
 
  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();
 
  // Prevents calling the API repeatedly on every navbar re-render
  private lastLoaded: number = 0;
  private CACHE_MS = 30000; // only re-fetch every 30 seconds
 
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}
 
  loadNotifications(force: boolean = false): void {
    // Don't call if not logged in
    const userId = this.authService.getUserID();
    if (!userId) return;
 
    // Don't call again if we fetched within last 30 seconds
    const now = Date.now();
    if (!force && (now - this.lastLoaded) < this.CACHE_MS) return;
    this.lastLoaded = now;
 
    // ✅ CORRECT URL — matches your backend's [HttpGet] with no userId in URL
    // Your backend reads userId from the JWT token automatically
    this.http.get<any[]>(`${this.apiUrl}/notifications`)
      .pipe(catchError(() => of([])))  // silently ignore errors, return empty
      .subscribe((data: any) => {
        const list = Array.isArray(data) ? data : [];
 
        // ✅ Map backend field names to what our navbar template uses
        // Backend returns: NotificationID, Message, IsRead, CreatedAt
        const mapped = list.map((n: any) => ({
          notificationID: n.notificationID ?? n.NotificationID,
          message:        n.message        ?? n.Message,
          isRead:         n.isRead         ?? n.IsRead         ?? false,
          type:           n.type           ?? n.Type           ?? 'info',
          // Backend uses 'CreatedAt', our template uses 'createdDate'
          createdDate:    n.createdAt      ?? n.CreatedAt      ?? n.createdDate ?? ''
        }));
 
        this.notificationsSubject.next(mapped);
        const unread = mapped.filter((n: any) => !n.isRead).length;
        this.unreadCountSubject.next(unread);
      });
  }
 
  // Mark a single notification as read
  markAsRead(notificationId: number): void {
    // Update locally first (instant UI feedback)
    const current = this.notificationsSubject.value.map(n =>
      n.notificationID === notificationId ? { ...n, isRead: true } : n
    );
    this.notificationsSubject.next(current);
    this.unreadCountSubject.next(current.filter(n => !n.isRead).length);
 
    // ✅ Matches your backend: [HttpPut("{id}/read")]
    this.http.put(`${this.apiUrl}/notifications/${notificationId}/read`, {})
      .pipe(catchError(() => of(null)))
      .subscribe();
  }
 
  // Mark all as read (local only — backend doesn't have this endpoint yet)
  markAllAsRead(): void {
    const current = this.notificationsSubject.value.map(n => ({ ...n, isRead: true }));
    this.notificationsSubject.next(current);
    this.unreadCountSubject.next(0);
  }
 
  getNotifications(): any[] {
    return this.notificationsSubject.value;
  }
 
  getUnreadCount(): number {
    return this.unreadCountSubject.value;
  }
 
  // Used after placing order / submitting return — adds instant notification in UI
  addLocalNotification(message: string, type: string = 'info'): void {
    const newNotif = {
      notificationID: Date.now(),
      message,
      type,
      isRead: false,
      createdDate: new Date().toISOString()
    };
    const updated = [newNotif, ...this.notificationsSubject.value];
    this.notificationsSubject.next(updated);
    this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
  }
 
  // Call this on logout to clear state
  reset(): void {
    this.notificationsSubject.next([]);
    this.unreadCountSubject.next(0);
    this.lastLoaded = 0;
  }
}