export type MenuCategory =
  | 'Starters'
  | 'Mains'
  | 'Breads & Rice'
  | 'Desserts'
  | 'Beverages';

export type DietaryFilter = 'all' | 'veg' | 'non-veg';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  isVeg: boolean;
  price: number;
  prepTime: string;
  prepMinutes: number;
  description: string;
  tag?: string;
  available: boolean;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  isVeg: boolean;
  price: number;
  prepMinutes: number;
  quantity: number;
  note: string;
}

export type FulfillmentMode = 'dine-in' | 'takeaway';

export type PaymentMethod =
  | 'UPI (GPay / PhonePe / Paytm)'
  | 'Credit / Debit Card'
  | 'Pay at Counter';

export type OrderStatus =
  | 'Order Placed'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending at Counter' | 'Refunded';

export interface OrderTotals {
  subtotal: number;
  gst: number;
  total: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  destinationInfo: string; // Delivery address, Table number, or Pickup note
  items: CartItem[];
  totals: OrderTotals;
  paymentMethod: PaymentMethod;
  paymentDetail?: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  estimatedMinutes: number;
}

export interface SettlementAccount {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  ownerEmail: string;
}

export interface SmsNotification {
  id: string;
  orderId: string;
  phone: string;
  sentAt: string;
  type: 'Order & Payment Confirmation' | 'Status Update';
  message: string;
}


