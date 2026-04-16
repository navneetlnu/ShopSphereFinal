import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, Navbar],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  products: any[] = [];
  categories: any[] = [];
  isLoading = true;
  mySellerID: number = 0;
  showAddForm = false;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  productForm: FormGroup;

  private apiUrl = 'https://localhost:7123/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      categoryID: ['', Validators.required],
      sku: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadMySellerIDThenProduct();
  }



  loadProducts(): void {
    this.http.get<any[]>(`${this.apiUrl}/product`)
      .subscribe({
        next: (data) => {
          // Show only this seller's products
          this.products = data.filter(p =>
          (p.sellerID ?? p.SellerID) === this.mySellerID
          );
          this.isLoading = false;
        },
        error: () => { this.isLoading = false; }
      });
  }

  loadCategories(): void {
    this.http.get<any[]>(`${this.apiUrl}/category`)
      .subscribe({
        next: (data) => { this.categories = data; },
        error: () => {}
      });
  }

  loadMySellerIDThenProduct(): void {
  // GET /api/seller/all — get all sellers, find the one matching logged-in userID
  const userId = this.authService.getUserID();
  this.http.get<any[]>(`${this.apiUrl}/seller/all`)
    .subscribe({
      next: (sellers) => {
        const mine = sellers.find(
          s => (s.userID ?? s.UserID) === userId
        );
        if (mine) {
          this.mySellerID = mine.sellerID ?? mine.SellerID ?? 0;
        }
        this.loadProducts();         // Load product after sellerID is ready
      },
      error: () => {
        this.loadProducts();               // Load anyway if seller fetch fails
      }
    });
  }

  toggleForm(): void {
    this.showAddForm = !this.showAddForm;
    this.successMessage = '';
    this.errorMessage = '';
    if (!this.showAddForm) {
      this.productForm.reset();
    }
  }

  onSubmit(): void {
    if (this.productForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = {
      ...this.productForm.value,
      sellerID: this.mySellerID,
      categoryID: parseInt(this.productForm.value.categoryID),
      price: parseFloat(this.productForm.value.price),
      status: 'Active'
    };

    this.http.post(`${this.apiUrl}/product`, payload)
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Product added successfully!';
          this.productForm.reset();
          this.loadProducts();
          setTimeout(() => {
            this.successMessage = '';
            this.showAddForm = false;
          }, 2000);
        },
        error: () => {
          this.isSubmitting = false;
          this.errorMessage = 'Failed to add product.';
        }
      });

  }

  // onImageError(event: any): void {
  //   event.target.src = 'assets/images/default-product.png';
  // }
}

