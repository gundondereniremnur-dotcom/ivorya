import type { OrderStatus, ProductCategory } from "./types";

export const DEFAULT_HOURLY_CAPACITY = 20;

export const RESERVATION_TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
] as const;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "coffee",
  "cold",
  "dessert",
  "breakfast",
];

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "preparing",
  "completed",
];

export const CAFE_INFO = {
  name: "Ivorya Cafe",
  taglineTr: "Fırından Taze, Fincandan Sıcak",
  taglineEn: "Fresh from the Oven, Warm in Every Cup",
  phone: "+90 212 555 01 84",
  whatsappNumber: "905550001122",
  email: "merhaba@ivoryacafe.com",
  instagramHandle: "ivoryacafe",
  instagramUrl: "https://instagram.com/ivoryacafe",
  addressTr: "Bağdat Caddesi No: 214, Kadıköy / İstanbul",
  addressEn: "Bagdat Avenue No: 214, Kadikoy / Istanbul",
  hoursTr: "Her Gün 08:30 – 22:30",
  hoursEn: "Daily 08:30 – 22:30",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kadikoy+Bagdat+Caddesi+Istanbul&output=embed",
};

export const AVAILABLE_IMAGES = [
  "/images/coffee-latte.jpg",
  "/images/coffee-iced.jpg",
  "/images/dessert-cheesecake.jpg",
  "/images/dessert-tiramisu.jpg",
  "/images/breakfast-avocado.jpg",
  "/images/breakfast-granola.jpg",
  "/images/hero-cafe.jpg",
  "/images/about-interior.jpg",
  "/images/barista-team.jpg",
];
