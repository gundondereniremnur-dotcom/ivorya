import type {
  OrderRecord,
  OrderStatus,
  OrderType,
  Product,
  ReservationRecord,
  Review,
  TimeSlotAvailability,
} from "../../shared/types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      (data as { message?: string }).message || `HTTP ${res.status}`
    ) as Error & { status?: number; code?: string; extra?: Record<string, unknown> };
    err.status = res.status;
    err.code = (data as { error?: string }).error;
    err.extra = data as Record<string, unknown>;
    throw err;
  }
  return data as T;
}

export const api = {
  getProducts: (params?: { category?: string; search?: string; featured?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    if (params?.featured) qs.set("featured", "1");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ products: Product[] }>(`/api/products${suffix}`);
  },

  getReviews: () =>
    request<{ reviews: Review[]; total: number; averageRating: number }>("/api/reviews"),

  createReview: (payload: { author_name: string; rating: number; comment: string }) =>
    request<{ review: Review }>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Note: Card payment details are deliberately excluded from this payload
  createOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    order_type: OrderType;
    notes: string;
    items: Array<{ productId: number; quantity: number }>;
  }) =>
    request<{
      order: {
        id: number;
        order_code: string;
        customer_name: string;
        order_type: OrderType;
        total_amount: number;
        status: OrderStatus;
        created_at: string;
      };
    }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getAvailability: (date: string) =>
    request<{ date: string; maxCapacity: number; slots: TimeSlotAvailability[] }>(
      `/api/reservations/availability?date=${encodeURIComponent(date)}`
    ),

  createReservation: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    reservation_date: string;
    reservation_time: string;
    party_size: number;
    notes: string;
  }) =>
    request<{ reservation: ReservationRecord }>("/api/reservations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  sendContactMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) =>
    request<{ ok: boolean }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  admin: {
    me: () => request<{ authenticated: boolean; username?: string }>("/api/admin/me"),
    login: (username: string, password: string) =>
      request<{ authenticated: boolean; username: string }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }),
    logout: () =>
      request<{ ok: boolean }>("/api/admin/logout", {
        method: "POST",
      }),
    overview: () =>
      request<{
        products: number;
        activeOrders: number;
        activeReservations: number;
        reviews: number;
      }>("/api/admin/overview"),
    getProducts: () => request<{ products: Product[] }>("/api/admin/products"),
    createProduct: (payload: {
      name: string;
      name_en: string;
      category: string;
      price: number;
      description: string;
      description_en: string;
      allergens: string;
      allergens_en: string;
      image_url: string;
      featured: boolean;
      available: boolean;
    }) =>
      request<{ product: Product }>("/api/admin/products", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateProduct: (
      id: number,
      payload: Partial<{
        name: string;
        name_en: string;
        category: string;
        price: number;
        description: string;
        description_en: string;
        allergens: string;
        allergens_en: string;
        image_url: string;
        featured: boolean;
        available: boolean;
      }>
    ) =>
      request<{ product: Product }>(`/api/admin/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    deleteProduct: (id: number) =>
      request<{ ok: boolean; id: number }>(`/api/admin/products/${id}`, {
        method: "DELETE",
      }),
    getOrders: () => request<{ orders: OrderRecord[] }>("/api/admin/orders"),
    updateOrderStatus: (id: number, status: OrderStatus) =>
      request<{ order: OrderRecord }>(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    getReservations: () =>
      request<{ reservations: ReservationRecord[] }>("/api/admin/reservations"),
    updateReservationStatus: (id: number, status: OrderStatus) =>
      request<{ reservation: ReservationRecord }>(
        `/api/admin/reservations/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      ),
    getReviews: () => request<{ reviews: Review[] }>("/api/admin/reviews"),
    deleteReview: (id: number) =>
      request<{ ok: boolean; id: number }>(`/api/admin/reviews/${id}`, {
        method: "DELETE",
      }),
  },
};
