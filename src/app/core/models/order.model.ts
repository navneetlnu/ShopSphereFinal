export interface Order {
    orderID: number;
    customerID: number;
    orderDate: string; // ISO format date string
    totalAmount: number;
    status: string; // e.g., "Pending", "Shipped", "Delivered", "Cancelled"
    items: OrderItem[]; // Array of order items
}

export interface OrderItem {
    orderItemID: number;
    productID: number;
    quantity: number;
    unitPrice: number; // Price at the time of order
}

export interface CreateOrder {
    customerID: number;
    items: CreateOrderItem[]; // Array of order items to create
}

export interface CreateOrderItem {
    productID: number;
    quantity: number;
    UnitPrice: number; // Price at the time of order
}