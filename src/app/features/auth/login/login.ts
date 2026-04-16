import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  // Form group holds all form fields
  loginForm: FormGroup;

  // For showing error messages
  errorMessage: string = '';

  // For showing loading spinner
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,        // Builds the form
    private authService: AuthService, // Calls login API
    private router: Router           // Redirects after login
  ) {
    // Define form fields and their validators
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Called when form is submitted
  onSubmit(): void {
    // Stop if form is invalid
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    // Call login API
    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.isLoading = false;

        console.log('Raw successful:', response);

        // Save token and user info
        this.authService.saveSession(response);

        // Redirect based on role
        const role = this.authService.getRole()?.toLowerCase();
        console.log('User role after login :', role);             // debug log to check role

        if (role === 'admin') this.router.navigate(['/admin/dashboard']);
        else if (role === 'seller') this.router.navigate(['/seller/dashboard']);
        else if (role === 'customer') this.router.navigate(['/customer/dashboard']);
        else if (role === 'logistics') this.router.navigate(['/logistics/dashboard']);
        else if (role === 'ops') this.router.navigate(['/ops/dashboard']);
        else this.errorMessage = 'Unknown user role: ${role}. Please contact Admin.';
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Login error:', err); // Log the error for debugging
        this.errorMessage = err.error?.message || err.message || 'Login failed. Please try again.';
      }
    });
  }

  // Helper to check field errors easily in HTML
  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}