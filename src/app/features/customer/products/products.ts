import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-customer-products',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  allProducts: any[] = [];
  filteredProducts: any[] = [];
  categories: any[] = [];
  isLoading = true;

  searchQuery = '';
  selectedCategory = '';
  sortBy = 'default';

  cartCount = 0;

  constructor(
    private productService: ProductService,
    public cartService: CartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();

    // Subscribe to cart changes in real time
    this.cartService.cart$.subscribe(cart => {
      this.cartCount = cart.reduce((sum: number, i: any) => sum + i.quantity, 0);
    });
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.allProducts = Array.isArray(data) ? data : [];
        this.filteredProducts = [...this.allProducts];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => { 
        this.isLoading = false;
        this.cdr.detectChanges();
       }
    });
  }

  loadCategories(): void {
    this.productService.getAllCategories().subscribe({
      next: (data) => { this.categories = data; },
      error: () => {}
    });
  }

  applyFilters(): void {
    let result = [...this.allProducts];

    if (this.searchQuery.trim()) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    if (this.selectedCategory) {
      result = result.filter(p =>
        p.categoryID === parseInt(this.selectedCategory)
      );
    }

    if (this.sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    this.filteredProducts = result;
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.sortBy = 'default';
    this.filteredProducts = [...this.allProducts];
  }

  addToCart(product: any): void {
    const productCopy = {...product };
    this.cartService.addToCart(product);
  }

  goToCart(): void {
    this.router.navigate(['/customer/orders']);
  }

  // onImageError(event: any): void {
  //   event.target.src = 'assets/default-product.png';
  // }
}
