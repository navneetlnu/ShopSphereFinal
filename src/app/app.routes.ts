import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
 
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
 
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then(m => m.Register)
  },
 
  // ===== CUSTOMER =====
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['customer'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/customer/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/customer/products/products').then(m => m.Products)
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/customer/orders/orders').then(m => m.Orders)
      },
      {
        path: 'returns',
        loadComponent: () =>
          import('./features/customer/returns/returns').then(m => m.Returns)
      }
    ]
  },
 
  // ===== SELLER =====
  {
    path: 'seller',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['seller'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/seller/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/seller/products/products').then(m => m.Products)
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('./features/seller/inventory/inventory').then(m => m.Inventory)
      }
    ]
  },
 
  // ===== ADMIN =====
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/users/users').then(m => m.Users)
      },
      {
        path: 'sellers',
        loadComponent: () =>
          import('./features/admin/sellers/sellers').then(m => m.Sellers)
      },

      {
        path: 'categories',
        loadComponent: () =>
          import('./features/admin/categories/categories')
            .then(m => m.Categories)
      }
    ]
  },
 
  // ===== LOGISTICS =====
  {
    path: 'logistics',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['logistics'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/logistics/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'shipments',
        loadComponent: () =>
          import('./features/logistics/dashboard/dashboard').then(m => m.Dashboard)
      }
    ]
  },
 
  // ===== OPS =====
  {
    path: 'ops',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ops'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/ops/dashboard/dashboard').then(m => m.Dashboard)
      }
    ]
  },
 
  // Catch-all
  { path: '**', redirectTo: 'login' }
];