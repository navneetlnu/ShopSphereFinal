// This automatically intercepts all HTTP requests and adds the JWT token to every API request. Without this, we would have to manually add the token to every request.

import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

// This runs before EVERY HTTP request automatically
export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getToken();

  // If token exists, add it to the request header
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(cloned); // Send modified request
  }

  return next(req); // Send original request if no token
};