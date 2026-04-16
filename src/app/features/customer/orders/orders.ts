import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../../../shared/components/navbar/navbar';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { PaymentService } from '../../../core/services/payment.service';
import { ShipmentService } from '../../../core/services/shipment.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customer-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {

  activeTab: 'cart' | 'history' | 'track' = 'cart';

  // Cart state
  cartItems: any[] = [];

  // Order history state
  orders: any[] = [];
  isLoadingOrders = false;

  // Place order state
  isPlacingOrder = false;
  orderSuccess = false;
  lastOrderId: number | null = null;

  // Payment Modal state
  showPaymentModal = false;
  paymentMethod: 'UPI' | 'Card' | 'COD' = 'UPI';
  upiId = '';
  cardNumber = '';
  cardExpiry = '';
  cardCVV = '';
  isProcessingPayment = false;
  paymentSuccess = false;
  pendingOrderId: number | null = null;
  pendingOrderAmount = 0;

  // Shipment tracking state
  trackingOrder: any = null;
  trackingSteps: any[] = [];
  shipmentDetails: any = null;
  isLoadingTracking = false;

  private apiUrl = 'https://localhost:7123/api';

  constructor(
    public cartService: CartService,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private shipmentService: ShipmentService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.cartItems = this.cartService.getCart();
    this.cartService.cart$.subscribe(cart => {
      this.cartItems = cart;
      this.cdr.detectChanges();
    });
    this.loadOrders();
  }

  // ===================== TAB =====================
  switchTab(tab: 'cart' | 'history' | 'track'): void {
    this.activeTab = tab;
    if (tab === 'history') this.loadOrders();
  }

  // ===================== CART =====================
  get subtotal(): number { return this.cartService.totalPrice; }
  get deliveryFee(): number { return this.subtotal >= 500 ? 0 : 49; }
  get grandTotal(): number { return this.subtotal + this.deliveryFee; }

  updateQty(productID: number, qty: number): void {
    this.cartService.updateQuantity(productID, qty);
  }

  removeItem(productID: number): void {
    this.cartService.removeFromCart(productID);
  }

  // ===================== PLACE ORDER =====================
  placeOrder(): void {
    if (this.cartItems.length === 0) return;
    this.isPlacingOrder = true;

    const orderData = {
      items: this.cartItems.map(i => ({
        productID: i.productID,
        quantity: i.quantity,
        // unitPrice: i.price
      }))
    };

    this.orderService.placeOrder(orderData).subscribe({
      next: (response: any) => {
        this.isPlacingOrder = false;
        
        const orderId = response?.orderID ?? response?.data?.orderID ?? Date.now();
        this.pendingOrderId = orderId;
        this.pendingOrderAmount = this.grandTotal;
        // Show payment modal
        this.showPaymentModal = true;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isPlacingOrder = false;
        // Even on error, show payment modal for demo
        this.pendingOrderId = Math.floor(Math.random() * 9000) + 1000;
        this.pendingOrderAmount = this.grandTotal;
        this.showPaymentModal = true;
        this.cdr.detectChanges();
      }
    });
  }

  // ===================== PAYMENT MODAL =====================
  selectPaymentMethod(method: 'UPI' | 'Card' | 'COD'): void {
    this.paymentMethod = method;
  }

  get isPaymentFormValid(): boolean {
    if (this.paymentMethod === 'UPI') return this.upiId.includes('@') && this.upiId.length > 4;
    if (this.paymentMethod === 'Card') {
      return this.cardNumber.replace(/\s/g, '').length === 16
        && this.cardExpiry.length === 5
        && this.cardCVV.length >= 3;
    }
    return true; // COD always valid
  }

  confirmPayment(): void {
    if (!this.isPaymentFormValid && this.paymentMethod !== 'COD') return;
    this.isProcessingPayment = true;

    const txnRef = this.paymentService.generateTransactionRef(this.paymentMethod);

    // Simulate processing delay
    setTimeout(() => {
      this.paymentService.createPayment({
        orderID: this.pendingOrderId!,
        paymentMethod: this.paymentMethod,
        transactionReference: txnRef,
        amount: this.pendingOrderAmount
      }).subscribe();

      this.isProcessingPayment = false;
      this.paymentSuccess = true;
      this.lastOrderId = this.pendingOrderId;

      // Add notification
      this.notificationService.addLocalNotification(
        `Payment of ₹${this.pendingOrderAmount.toFixed(2)} confirmed via ${this.paymentMethod}. Order #${this.pendingOrderId}`,
        'payment'
      );

      // Clear cart
      this.cartService.clearCart();

      // After 2.5s close modal and go to history
      setTimeout(() => {
        this.showPaymentModal = false;
        this.paymentSuccess = false;
        this.pendingOrderId = null;
        this.upiId = '';
        this.cardNumber = '';
        this.cardExpiry = '';
        this.cardCVV = '';
        this.activeTab = 'history';
        this.loadOrders();
        this.cdr.detectChanges();
      }, 2500);

      this.cdr.detectChanges();
    }, 1800);
  }

  closePaymentModal(): void {
    if (this.isProcessingPayment) return;
    this.showPaymentModal = false;
    this.paymentSuccess = false;
  }

  formatCardNumber(event: any): void {
    let val = event.target.value.replace(/\D/g, '').substring(0, 16);
    this.cardNumber = val.match(/.{1,4}/g)?.join(' ') || val;
  }

  formatExpiry(event: any): void {
    let val = event.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 3) val = val.substring(0, 2) + '/' + val.substring(2);
    this.cardExpiry = val;
  }

  // ===================== ORDER HISTORY =====================
  loadOrders(): void {
  this.isLoadingOrders = true;
 
  // GET /api/orders/my-orders — backend reads customerID from JWT
  this.http.get<any>(`https://localhost:7123/api/orders/my-orders`)
    .pipe(catchError(() => of([])))
    .subscribe((data: any) => {
      // Handle both array response and wrapped response
      if (Array.isArray(data)) {
        this.orders = data;
      } else if (Array.isArray(data?.data)) {
        this.orders = data.data;
      } else {
        this.orders = [];
      }
      this.isLoadingOrders = false;
      this.cdr.detectChanges();
    });
}

  getStatusColor(status: string): string {
    const map: any = {
      'Placed': '#f59e0b',
      'Confirmed': '#3b82f6',
      'Packed': '#8b5cf6',
      'Shipped': '#0284c7',
      'OutForDelivery': '#f97316',
      'Delivered': '#16a34a',
      'Cancelled': '#ef4444',
      'Returned': '#6b7280'
    };
    return map[status] || '#64748b';
  }

  getStatusBg(status: string): string {
    const map: any = {
      'Placed': '#fef3c7',
      'Confirmed': '#dbeafe',
      'Packed': '#ede9fe',
      'Shipped': '#e0f2fe',
      'OutForDelivery': '#fff7ed',
      'Delivered': '#dcfce7',
      'Cancelled': '#fee2e2',
      'Returned': '#f1f5f9'
    };
    return map[status] || '#f1f5f9';
  }

  getTrackingSteps(order: any): any[] {
    return this.shipmentService.getTrackingSteps(order);
  }

  getEstimatedDelivery(order: any): string {
    return this.shipmentService.getEstimatedDelivery(order.orderDate || order.createdDate);
  }

  // ===================== SHIPMENT TRACKING =====================
  trackOrder(order: any): void {
    this.trackingOrder = order;
    this.trackingSteps = this.shipmentService.getTrackingSteps(order);
    this.shipmentDetails = null;
    this.isLoadingTracking = true;
    this.activeTab = 'track';

    this.shipmentService.getShipmentByOrder(order.orderID)
      .subscribe((data: any) => {
        this.shipmentDetails = data;
        this.isLoadingTracking = false;
        this.cdr.detectChanges();
      });
  }

  backToHistory(): void {
    this.activeTab = 'history';
    this.trackingOrder = null;
  }
}
