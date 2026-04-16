import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-customer-returns',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, Navbar],
  templateUrl: './returns.html',
  styleUrl: './returns.css'
})
export class Returns implements OnInit {

  returns: any[] = [];
  isLoading = true;
  showForm = false;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  returnForm: FormGroup;

  private apiUrl = 'https://localhost:7123/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.returnForm = this.fb.group({
      orderID: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.loadReturns();
  }

  loadReturns(): void {
    this.http.get<any[]>(`${this.apiUrl}/return`)
      .pipe(catchError(() => of([])))
      .subscribe((data: any) => {
        this.returns = Array.isArray(data) ? data : [];
        this.isLoading = false;
      });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    this.successMessage = '';
    this.errorMessage = '';
    if (!this.showForm) this.returnForm.reset();
  }

  onSubmit(): void {
    if (this.returnForm.invalid) return;
    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = {
      orderID: parseInt(this.returnForm.value.orderID),
      reason: this.returnForm.value.reason
    };

    this.http.post(`${this.apiUrl}/return`, payload)
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Return request submitted!';
          this.returnForm.reset();
          this.loadReturns();
          setTimeout(() => {
            this.successMessage = '';
            this.showForm = false;
          }, 2000);
        },
        error: () => {
          this.isSubmitting = false;
          this.errorMessage = 'Failed to submit return request.';
        }
      });
  }

  getStatusColor(status: string): string {
    const colors: any = {
      'Pending': '#d97706',
      'Approved': '#16a34a',
      'Rejected': '#dc2626',
      'Processed': '#0284c7'
    };
    return colors[status] || '#64748b';
  }
}


