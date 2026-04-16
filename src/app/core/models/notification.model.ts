export interface Notification {
    notificationID: number;
    userID: number;
    message: string;
    category: string; // e.g., "Order Update", "Promotion", "System Alert"
    status: string; // e.g., "Unread", "Read", "Archived"
    createdDate: string; // ISO format date string
}
