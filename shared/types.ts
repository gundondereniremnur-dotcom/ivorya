export type ProductCategory = "coffee" | "cold" | "dessert" | "breakfast";

export type OrderStatus = "pending" | "preparing" | "completed";
export type OrderType = "pickup" | "table" | "delivery";

export interface Product {
  id: number;
  name: string;
  name_en: string;
  category: ProductCategory;
  price: number;
  description: string;
  description_en: string;
  allergens: string;
  allergens_en: string;
  image_url: string;
  featured: number;
  available: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface OrderItemSnapshot {
  productId: number;
  name: string;
  nameEn: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  order_type: OrderType;
  notes: string;
  items_json: string;
  total_amount: number;
  payment_method: string;
  status: OrderStatus;
  created_at: string;
}

export interface ReservationRecord {
  id: number;
  reservation_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  notes: string;
  status: OrderStatus;
  created_at: string;
}

export interface TimeSlotAvailability {
  time: string;
  bookedSeats: number;
  remainingSeats: number;
  maxCapacity: number;
}
