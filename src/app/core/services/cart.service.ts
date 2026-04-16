import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  // BehaviorSubject keeps track of cart in real time
  private cartKey = 'shopsphere_cart';
  private cartSubject = new BehaviorSubject<any[]>(this.loadCart());

  // Any component can subscribe to this
  cart$ = this.cartSubject.asObservable();

  private loadCart(): any[] {
    const saved = localStorage.getItem(this.cartKey);
    return saved ? JSON.parse(saved) : [];
  }

  private saveCart(cart: any[]): void {
    localStorage.setItem(this.cartKey, JSON.stringify(cart));
    this.cartSubject.next(cart);
  }

  getCart(): any[] {
    return this.cartSubject.value;
  }

  addToCart(product: any): void {
    const cart = this.getCart();
    const existing = cart.find(i => i.productID === product.productID);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        productID: product.productID,
        name: product.name,
        price: product.price,
        quantity: 1,
        sku: product.sku
      });
    }
    this.saveCart(cart);
  }

  removeFromCart(productID: number): void {
    const cart = this.getCart().filter(i => i.productID !== productID);
    this.saveCart(cart);
  }

  updateQuantity(productID: number, quantity: number): void {
    const cart = this.getCart();
    const item = cart.find(i => i.productID === productID);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(productID);
        return;
      }
      item.quantity = quantity;
    }
    this.saveCart(cart);
  }

  clearCart(): void {
    this.saveCart([]);
  }

  get totalItems(): number {
    return this.getCart().reduce((sum, i) => sum + i.quantity, 0);
  }

  get totalPrice(): number {
    return this.getCart().reduce((sum, i) => sum + (i.price * i.quantity), 0);
  }

  isInCart(productID: number): boolean {
    return this.getCart().some(i => i.productID === productID);
  }
}

