export interface Product {
  id: number;
  title: string;
  price: number;       // USD (from dummyjson)
  thumbnail: string;
  description: string;
  category: string;
  stock: number;
  images?: string[];
  rating?: number;
  brand?: string;
  discountPercentage?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type CartAction =
  | { type: 'ADD_ITEM'; payload: Product }
  | { type: 'REMOVE_ITEM'; payload: number }
  | { type: 'UPDATE_QUANTITY'; payload: { id: number; quantity: number } }
  | { type: 'CLEAR_CART' };

export interface CartState {
  items: CartItem[];
}

export interface CheckoutFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface PaymentInitiatePayload {
  amount: number;              // in paisa (NPR × 100)
  purchase_order_id: string;
  purchase_order_name: string;
  customer_info: {
    name: string;
    email: string;
    phone: string;
  };
}

export interface PaymentInitiateResponse {
  payment_url: string;
  pidx: string;
}

export interface KhaltiLookupResponse {
  pidx: string;
  total_amount: number;        // in paisa
  status: 'Completed' | 'Pending' | 'Initiated' | 'Refunded' | 'Expired' | 'User canceled';
  transaction_id: string | null;
  fee: number;
  refunded: boolean;
}
