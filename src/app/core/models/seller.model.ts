export interface Seller {
    sellerID: number;
    UserID: number;
    storeName: string;
    complianceStatus: string; // e.g., "Pending", "Approved", "Rejected"
}

export interface SellerStore {
    storeId: number;
    sellerID: number;
    categoryFocus: string;
    rating: number; // Average rating from customer reviews
    status: string; // e.g., "Active", "Inactive", "Suspended"
}