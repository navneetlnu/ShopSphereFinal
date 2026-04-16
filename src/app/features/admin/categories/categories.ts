import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../../shared/components/navbar/navbar';
 
@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {
 
  categories: any[] = [];
  isLoading = true;
  showForm = false;
  newName = '';
  newDescription = '';
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
 
  private apiUrl = 'https://localhost:7123/api';
 
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    this.loadCategories();
  }
 
  loadCategories(): void {
    this.isLoading = true;
    // GET /api/category — public endpoint
    this.http.get<any[]>(`${this.apiUrl}/category`)
      .subscribe({
        next: (data) => {
          this.categories = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }
 
  toggleForm(): void {
    this.showForm = !this.showForm;
    this.newName = '';
    this.newDescription = '';
    this.successMessage = '';
    this.errorMessage = '';
  }
 
  addCategory(): void {
    if (!this.newName.trim()) {
      this.errorMessage = 'Category name is required.';
      return;
    }
 
    this.isSubmitting = true;
    this.errorMessage = '';
 
    // POST /api/category — admin only
    // Backend CreateCategoryDTO has: Name (required)
    this.http.post<any>(`${this.apiUrl}/category`, {
      name: this.newName.trim()
    }).subscribe({
      next: (data) => {
        this.isSubmitting = false;
        this.successMessage = `Category "${data.name}" added successfully!`;
        this.newName = '';
        this.newDescription = '';
        this.loadCategories();
        setTimeout(() => {
          this.successMessage = '';
          this.showForm = false;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Failed to add category.';
        this.cdr.detectChanges();
      }
    });
  }
 
  deleteCategory(categoryId: number, categoryName: string): void {
    if (!confirm(`Delete category "${categoryName}"? Products in this category may be affected.`)) return;
 
    // DELETE /api/category/{id} — admin only
    this.http.delete(`${this.apiUrl}/category/${categoryId}`)
      .subscribe({
        next: () => {
          this.categories = this.categories.filter(
            c => c.categoryID !== categoryId
          );
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert(err.error?.message || 'Failed to delete category.');
        }
      });
  }
 
  getTotalProducts(categoryId: number): number {
    // placeholder — actual count would need separate API
    return 0;
  }
}
 
