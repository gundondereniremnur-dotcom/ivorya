import { z } from "zod";
import {
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  RESERVATION_TIME_SLOTS,
} from "../../shared/constants.ts";

export const reviewCreateSchema = z.object({
  author_name: z
    .string()
    .trim()
    .min(2, "İsim en az 2 karakter olmalıdır.")
    .max(60, "İsim en fazla 60 karakter olabilir."),
  rating: z
    .number()
    .int("Puan tam sayı olmalıdır.")
    .min(1, "Puan 1 ile 5 arasında olmalıdır.")
    .max(5, "Puan 1 ile 5 arasında olmalıdır."),
  comment: z
    .string()
    .trim()
    .min(5, "Yorum en az 5 karakter olmalıdır.")
    .max(500, "Yorum en fazla 500 karakter olabilir."),
});

export const orderCreateSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalıdır.")
    .max(80, "Ad soyad en fazla 80 karakter olabilir."),
  customer_phone: z
    .string()
    .trim()
    .min(7, "Geçerli bir telefon numarası giriniz.")
    .max(25, "Telefon numarası çok uzun."),
  order_type: z.enum(["pickup", "table", "delivery"]).default("pickup"),
  notes: z.string().trim().max(300, "Not en fazla 300 karakter olabilir.").default(""),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Sepetiniz boş olamaz.")
    .max(30, "Tek siparişte en fazla 30 kalem bulunabilir."),
});

export const reservationCreateSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalıdır.")
    .max(80, "Ad soyad en fazla 80 karakter olabilir."),
  customer_phone: z
    .string()
    .trim()
    .min(7, "Geçerli bir telefon numarası giriniz.")
    .max(25, "Telefon numarası çok uzun."),
  customer_email: z
    .union([z.string().trim().email("Geçerli bir e-posta adresi giriniz."), z.literal("")])
    .default(""),
  reservation_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-AA-GG formatında olmalıdır."),
  reservation_time: z.enum(RESERVATION_TIME_SLOTS, {
    errorMap: () => ({ message: "Geçersiz saat dilimi seçildi." }),
  }),
  party_size: z
    .number()
    .int("Kişi sayısı tam sayı olmalıdır.")
    .min(1, "En az 1 kişi seçilmelidir.")
    .max(12, "Tek rezervasyonda en fazla 12 kişi seçilebilir."),
  notes: z.string().trim().max(300).default(""),
});

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(1000),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  name_en: z.string().trim().max(100).default(""),
  category: z.enum(PRODUCT_CATEGORIES as [string, ...string[]]),
  price: z.number().min(1).max(10000),
  description: z.string().trim().min(5).max(500),
  description_en: z.string().trim().max(500).default(""),
  allergens: z.string().trim().max(200).default("Yok"),
  allergens_en: z.string().trim().max(200).default("None"),
  image_url: z.string().trim().min(1).max(300),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const productUpdateSchema = productCreateSchema.partial();

export const statusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES as [string, ...string[]]),
});
