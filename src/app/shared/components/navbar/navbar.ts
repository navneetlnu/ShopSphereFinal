import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
 
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit, OnDestroy {
 
  showNotifications = false;
  notifications: any[] = [];
  unreadCount = 0;
  searchQuery = '';
 
  private subs = new Subscription();
 
  constructor(
    public authService: AuthService,
    public notificationService: NotificationService,
    private router: Router
  ) {}
 
  ngOnInit(): void {
    // Load notifications — the service caches so this won't spam the API
    this.notificationService.loadNotifications();
 
    // Subscribe to live notification updates
    this.subs.add(
      this.notificationService.notifications$.subscribe(n => {
        this.notifications = n.slice(0, 8);
      })
    );
 
    this.subs.add(
      this.notificationService.unreadCount$.subscribe(c => {
        this.unreadCount = c;
      })
    );
  }
 
  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
 
  logout(): void {
    this.notificationService.reset(); // clear notification state on logout
    this.authService.logout();
    this.router.navigate(['/login']);
  }
 
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }
 
  markAsRead(notif: any, event: Event): void {
    event.stopPropagation();
    if (!notif.isRead) {
      this.notificationService.markAsRead(notif.notificationID);
    }
  }
 
  markAllRead(): void {
    this.notificationService.markAllAsRead();
  }
 
  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/customer/products'], {
        queryParams: { q: this.searchQuery }
      });
    }
  }
 
  // Close notification dropdown when clicking anywhere outside it
  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notif-wrapper')) {
      this.showNotifications = false;
    }
  }
 
  get role(): string {
    return this.authService.getRole()?.toLowerCase() || '';
  }
 
  get userName(): string {
    return this.authService.getName() || 'User';
  }
 
  get userInitial(): string {
    return (this.authService.getName() || 'U').charAt(0).toUpperCase();
  }
 
  get isCustomer(): boolean {
    return this.role === 'customer';
  }
 
  get navLinks(): { label: string; path: string }[] {
    if (this.role === 'customer') return [
      { label: '🏠 Home',       path: '/customer/dashboard' },
      { label: '🛍️ Products',   path: '/customer/products'  },
      { label: '📦 My Orders',  path: '/customer/orders'    },
      { label: '↩️ Returns',    path: '/customer/returns'   }
    ];
    if (this.role === 'seller') return [
      { label: '🏠 Dashboard',  path: '/seller/dashboard'   },
      { label: '📦 Products',   path: '/seller/products'    },
      { label: '📊 Inventory',  path: '/seller/inventory'   }
    ];
    if (this.role === 'admin') return [
      { label: '🏠 Dashboard',  path: '/admin/dashboard'    },
      { label: '👥 Users',      path: '/admin/users'        },
      { label: '🏪 Sellers',    path: '/admin/sellers'      },
      { label: '🔖 Categories',    path: '/admin/categories'      }
    ];
    if (this.role === 'logistics') return [
      { label: '🏠 Dashboard',  path: '/logistics/dashboard' }
    ];
    if (this.role === 'ops') return [
      { label: '🏠 Dashboard',  path: '/ops/dashboard'      }
    ];
    return [];
  }
 
  getNotifIcon(type: string): string {
    const icons: any = {
      'order':   '📦',
      'payment': '💳',
      'return':  '↩️',
      'shipping':'🚚',
      'info':    'ℹ️',
      'success': '✅',
      'warning': '⚠️'
    };
    return icons[type?.toLowerCase()] || 'ℹ️';
  }
 
  // Works with 'createdDate' field (which our service maps to)
  getTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const now  = new Date();
    const then = new Date(dateStr);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60)    return 'just now';
    if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }
}