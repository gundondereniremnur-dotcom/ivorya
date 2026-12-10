import { Hono } from "hono";
import {
  DEFAULT_HOURLY_CAPACITY,
  RESERVATION_TIME_SLOTS,
} from "../../shared/constants.ts";
import type {
  OrderItemSnapshot,
  Product,
  TimeSlotAvailability,
} from "../../shared/types.ts";
import {
  clearAdminSessionCookie,
  createSessionToken,
  getAuthConfig,
  getAuthenticatedAdmin,
  requireAdmin,
  setAdminSessionCookie,
  timingSafeEqual,
} from "./auth.ts";
import type { Env } from "./types.ts";
import {
  contactCreateSchema,
  orderCreateSchema,
  productCreateSchema,
  productUpdateSchema,
  reservationCreateSchema,
  reviewCreateSchema,
  statusUpdateSchema,
} from "./validation.ts";

export const app = new Hono<{ Bindings: Env }>().basePath("/api");

function getHourlyCapacity(env: Env): number {
  const parsed = Number(env.CAFE_HOURLY_CAPACITY);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.floor(parsed)
    : DEFAULT_HOURLY_CAPACITY;
}

function generateCode(prefix: string): string {
  const rand = (crypto.getRandomValues(new Uint32Array(1))[0] % 9000) + 1000;
  return `${prefix}-${rand}`;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Public Health & Catalog
// ---------------------------------------------------------------------------

app.get("/health", async (c) => {
  try {
    await c.env.DB.prepare("SELECT 1").first();
    return c.json({ ok: true, database: "connected" });
  } catch {
    return c.json({ ok: false, error: "Database unavailable" }, 500);
  }
});

app.get("/products", async (c) => {
  const category = c.req.query("category")?.trim();
  const search = c.req.query("search")?.trim();
  const featured = c.req.query("featured")?.trim();

  const clauses: string[] = ["available = 1"];
  const params: unknown[] = [];

  if (category && category !== "all") {
    clauses.push("category = ?");
    params.push(category);
  }

  if (featured === "1" || featured === "true") {
    clauses.push("featured = 1");
  }

  if (search) {
    clauses.push(
      "(LOWER(name) LIKE ? OR LOWER(name_en) LIKE ? OR LOWER(description) LIKE ? OR LOWER(description_en) LIKE ? OR LOWER(allergens) LIKE ?)"
    );
    const pattern = `%${search.toLowerCase()}%`;
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const sql = `SELECT * FROM products WHERE ${clauses.join(" AND ")} ORDER BY featured DESC, id ASC`;
  const { results } = await c.env.DB.prepare(sql)
    .bind(...params)
    .all<Product>();

  return c.json({ products: results ?? [] });
});

// ---------------------------------------------------------------------------
// Public Reviews
// ---------------------------------------------------------------------------

app.get("/reviews", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT id, author_name, rating, comment, created_at FROM reviews ORDER BY created_at DESC, id DESC"
  ).all<{
    id: number;
    author_name: string;
    rating: number;
    comment: string;
    created_at: string;
  }>();

  const reviews = results ?? [];
  const total = reviews.length;
  const averageRating =
    total > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + Number(r.rating), 0) / total
          ).toFixed(1)
        )
      : 0;

  return c.json({ reviews, total, averageRating });
});

app.post("/reviews", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON", message: "Geçersiz istek gövdesi." }, 400);
  }

  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Doğrulama hatası.",
        issues: parsed.error.issues,
      },
      400
    );
  }

  const { author_name, rating, comment } = parsed.data;

  const inserted = await c.env.DB.prepare(
    "INSERT INTO reviews (author_name, rating, comment) VALUES (?, ?, ?) RETURNING id, author_name, rating, comment, created_at"
  )
    .bind(author_name, rating, comment)
    .first();

  return c.json({ review: inserted }, 201);
});

// ---------------------------------------------------------------------------
// Public Orders (Card details are NEVER accepted, logged, or stored)
// ---------------------------------------------------------------------------

app.post("/orders", async (c) => {
  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await c.req.json()) as Record<string, unknown>;
  } catch {
    return c.json({ error: "INVALID_JSON", message: "Geçersiz istek gövdesi." }, 400);
  }

  const sanitizedInput = {
    customer_name: rawBody?.customer_name,
    customer_phone: rawBody?.customer_phone,
    order_type: rawBody?.order_type,
    notes: rawBody?.notes,
    items: rawBody?.items,
  };

  const parsed = orderCreateSchema.safeParse(sanitizedInput);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Sipariş bilgileri eksik veya hatalı.",
        issues: parsed.error.issues,
      },
      400
    );
  }

  const { customer_name, customer_phone, order_type, notes, items } = parsed.data;

  const quantityById = new Map<number, number>();
  for (const item of items) {
    quantityById.set(
      item.productId,
      (quantityById.get(item.productId) ?? 0) + item.quantity
    );
  }

  const productIds = Array.from(quantityById.keys());
  const placeholders = productIds.map(() => "?").join(", ");
  const { results: dbProducts } = await c.env.DB.prepare(
    `SELECT id, name, name_en, price, available FROM products WHERE id IN (${placeholders})`
  )
    .bind(...productIds)
    .all<Pick<Product, "id" | "name" | "name_en" | "price" | "available">>();

  const productMap = new Map((dbProducts ?? []).map((p) => [p.id, p]));

  const snapshots: OrderItemSnapshot[] = [];
  let totalAmount = 0;

  for (const [productId, quantity] of quantityById.entries()) {
    const prod = productMap.get(productId);
    if (!prod || prod.available !== 1) {
      return c.json(
        {
          error: "PRODUCT_UNAVAILABLE",
          message: "Sepetinizdeki bir ürün artık mevcut değil.",
        },
        400
      );
    }
    const lineTotal = Number((prod.price * quantity).toFixed(2));
    totalAmount = Number((totalAmount + lineTotal).toFixed(2));
    snapshots.push({
      productId: prod.id,
      name: prod.name,
      nameEn: prod.name_en || prod.name,
      unitPrice: prod.price,
      quantity,
      lineTotal,
    });
  }

  const orderCode = generateCode("IVR");
  const created = await c.env.DB.prepare(
    `INSERT INTO orders (order_code, customer_name, customer_phone, order_type, notes, items_json, total_amount, payment_method, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'card_demo', 'pending')
     RETURNING id, order_code, customer_name, order_type, items_json, total_amount, status, created_at`
  )
    .bind(
      orderCode,
      customer_name,
      customer_phone,
      order_type,
      notes,
      JSON.stringify(snapshots),
      totalAmount
    )
    .first();

  return c.json(
    {
      order: {
        ...created,
        items: snapshots,
      },
    },
    201
  );
});

// ---------------------------------------------------------------------------
// Public Reservations (Hourly Capacity Controlled)
// ---------------------------------------------------------------------------

app.get("/reservations/availability", async (c) => {
  const date = c.req.query("date")?.trim() || getTodayIsoDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return c.json({ error: "INVALID_DATE", message: "Geçersiz tarih formatı." }, 400);
  }

  const maxCapacity = getHourlyCapacity(c.env);
  const { results } = await c.env.DB.prepare(
    "SELECT reservation_time, COALESCE(SUM(party_size), 0) AS booked FROM reservations WHERE reservation_date = ? GROUP BY reservation_time"
  )
    .bind(date)
    .all<{ reservation_time: string; booked: number }>();

  const bookedMap = new Map(
    (results ?? []).map((r) => [r.reservation_time, Number(r.booked)])
  );

  const slots: TimeSlotAvailability[] = RESERVATION_TIME_SLOTS.map((time) => {
    const bookedSeats = bookedMap.get(time) ?? 0;
    const remainingSeats = Math.max(0, maxCapacity - bookedSeats);
    return {
      time,
      bookedSeats,
      remainingSeats,
      maxCapacity,
    };
  });

  return c.json({ date, maxCapacity, slots });
});

app.post("/reservations", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON", message: "Geçersiz istek gövdesi." }, 400);
  }

  const parsed = reservationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Rezervasyon bilgileri hatalı.",
        issues: parsed.error.issues,
      },
      400
    );
  }

  const data = parsed.data;
  if (data.reservation_date < getTodayIsoDate()) {
    return c.json(
      {
        error: "PAST_DATE",
        message: "Geçmiş bir tarih için rezervasyon oluşturulamaz.",
      },
      400
    );
  }

  const maxCapacity = getHourlyCapacity(c.env);
  const reservationCode = generateCode("RSV");

  const inserted = await c.env.DB.prepare(
    `INSERT INTO reservations (
      reservation_code, customer_name, customer_phone, customer_email,
      reservation_date, reservation_time, party_size, notes, status
    )
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'pending'
    WHERE (
      SELECT COALESCE(SUM(party_size), 0)
      FROM reservations
      WHERE reservation_date = ? AND reservation_time = ?
    ) + ? <= ?
    RETURNING id, reservation_code, customer_name, reservation_date, reservation_time, party_size, status, created_at`
  )
    .bind(
      reservationCode,
      data.customer_name,
      data.customer_phone,
      data.customer_email,
      data.reservation_date,
      data.reservation_time,
      data.party_size,
      data.notes,
      data.reservation_date,
      data.reservation_time,
      data.party_size,
      maxCapacity
    )
    .first();

  if (!inserted) {
    const current = await c.env.DB.prepare(
      "SELECT COALESCE(SUM(party_size), 0) AS booked FROM reservations WHERE reservation_date = ? AND reservation_time = ?"
    )
      .bind(data.reservation_date, data.reservation_time)
      .first<{ booked: number }>();

    const remainingSeats = Math.max(0, maxCapacity - Number(current?.booked ?? 0));
    return c.json(
      {
        error: "CAPACITY_EXCEEDED",
        message: `Seçilen saat dilimi için yeterli kapasite yok. Kalan kontenjan: ${remainingSeats} kişi.`,
        remainingSeats,
      },
      409
    );
  }

  return c.json({ reservation: inserted }, 201);
});

// ---------------------------------------------------------------------------
// Public Contact Form
// ---------------------------------------------------------------------------

app.post("/contact", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON", message: "Geçersiz istek gövdesi." }, 400);
  }

  const parsed = contactCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Form alanlarını kontrol ediniz.",
      },
      400
    );
  }

  const { name, email, subject, message } = parsed.data;
  await c.env.DB.prepare(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)"
  )
    .bind(name, email, subject, message)
    .run();

  return c.json({ ok: true }, 201);
});

// ---------------------------------------------------------------------------
// Admin Authentication Routes
// ---------------------------------------------------------------------------

app.post("/admin/login", async (c) => {
  const authConfig = getAuthConfig(c.env);
  if (!authConfig) {
    return c.json(
      {
        error: "SERVER_MISCONFIGURED",
        message:
          "Yönetici ortam değişkenleri (ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_SESSION_SECRET) tanımlı değil.",
      },
      500
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON", message: "Geçersiz istek." }, 400);
  }

  const username = (body.username ?? "").trim();
  const password = body.password ?? "";

  const validUser = timingSafeEqual(username, authConfig.username);
  const validPass = timingSafeEqual(password, authConfig.password);

  if (!validUser || !validPass) {
    return c.json(
      { error: "INVALID_CREDENTIALS", message: "Kullanıcı adı veya şifre hatalı." },
      401
    );
  }

  const token = await createSessionToken(authConfig.username, authConfig.secret);
  setAdminSessionCookie(c, token);
  return c.json({ authenticated: true, username: authConfig.username });
});

app.post("/admin/logout", (c) => {
  clearAdminSessionCookie(c);
  return c.json({ ok: true });
});

app.get("/admin/me", async (c) => {
  const session = await getAuthenticatedAdmin(c);
  if (!session) {
    return c.json({ authenticated: false }, 200);
  }
  return c.json({ authenticated: true, username: session.sub });
});

// ---------------------------------------------------------------------------
// Admin Protected Routes
// ---------------------------------------------------------------------------

app.use("/admin/*", async (c, next) => {
  const path = c.req.path;
  if (
    path === "/api/admin/login" ||
    path === "/api/admin/logout" ||
    path === "/api/admin/me"
  ) {
    await next();
    return;
  }
  return requireAdmin(c, next);
});

app.get("/admin/overview", async (c) => {
  const [productsCount, pendingOrders, pendingReservations, reviewsCount] =
    await Promise.all([
      c.env.DB.prepare("SELECT COUNT(*) AS count FROM products").first<{ count: number }>(),
      c.env.DB.prepare(
        "SELECT COUNT(*) AS count FROM orders WHERE status != 'completed'"
      ).first<{ count: number }>(),
      c.env.DB.prepare(
        "SELECT COUNT(*) AS count FROM reservations WHERE status != 'completed'"
      ).first<{ count: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS count FROM reviews").first<{ count: number }>(),
    ]);

  return c.json({
    products: Number(productsCount?.count ?? 0),
    activeOrders: Number(pendingOrders?.count ?? 0),
    activeReservations: Number(pendingReservations?.count ?? 0),
    reviews: Number(reviewsCount?.count ?? 0),
  });
});

app.get("/admin/products", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM products ORDER BY id DESC"
  ).all<Product>();
  return c.json({ products: results ?? [] });
});

app.post("/admin/products", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON" }, 400);
  }

  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Ürün bilgileri geçersiz.",
      },
      400
    );
  }

  const d = parsed.data;
  const created = await c.env.DB.prepare(
    `INSERT INTO products (name, name_en, category, price, description, description_en, allergens, allergens_en, image_url, featured, available)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`
  )
    .bind(
      d.name,
      d.name_en || d.name,
      d.category,
      d.price,
      d.description,
      d.description_en || d.description,
      d.allergens,
      d.allergens_en || d.allergens,
      d.image_url,
      d.featured ? 1 : 0,
      d.available ? 1 : 0
    )
    .first<Product>();

  return c.json({ product: created }, 201);
});

app.patch("/admin/products/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "INVALID_ID" }, 400);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON" }, 400);
  }

  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Güncelleme verisi geçersiz.",
      },
      400
    );
  }

  const d = parsed.data;
  const sets: string[] = [];
  const params: unknown[] = [];

  if (d.name !== undefined) {
    sets.push("name = ?");
    params.push(d.name);
  }
  if (d.name_en !== undefined) {
    sets.push("name_en = ?");
    params.push(d.name_en);
  }
  if (d.category !== undefined) {
    sets.push("category = ?");
    params.push(d.category);
  }
  if (d.price !== undefined) {
    sets.push("price = ?");
    params.push(d.price);
  }
  if (d.description !== undefined) {
    sets.push("description = ?");
    params.push(d.description);
  }
  if (d.description_en !== undefined) {
    sets.push("description_en = ?");
    params.push(d.description_en);
  }
  if (d.allergens !== undefined) {
    sets.push("allergens = ?");
    params.push(d.allergens);
  }
  if (d.allergens_en !== undefined) {
    sets.push("allergens_en = ?");
    params.push(d.allergens_en);
  }
  if (d.image_url !== undefined) {
    sets.push("image_url = ?");
    params.push(d.image_url);
  }
  if (d.featured !== undefined) {
    sets.push("featured = ?");
    params.push(d.featured ? 1 : 0);
  }
  if (d.available !== undefined) {
    sets.push("available = ?");
    params.push(d.available ? 1 : 0);
  }

  if (sets.length === 0) {
    return c.json({ error: "NO_FIELDS" }, 400);
  }

  sets.push("updated_at = datetime('now')");
  params.push(id);

  const updated = await c.env.DB.prepare(
    `UPDATE products SET ${sets.join(", ")} WHERE id = ? RETURNING *`
  )
    .bind(...params)
    .first<Product>();

  if (!updated) {
    return c.json({ error: "NOT_FOUND" }, 404);
  }

  return c.json({ product: updated });
});

app.delete("/admin/products/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "INVALID_ID" }, 400);
  }

  const result = await c.env.DB.prepare(
    "DELETE FROM products WHERE id = ? RETURNING id"
  )
    .bind(id)
    .first();

  if (!result) {
    return c.json({ error: "NOT_FOUND" }, 404);
  }

  return c.json({ ok: true, id });
});

app.get("/admin/orders", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM orders ORDER BY created_at DESC, id DESC"
  ).all();
  return c.json({ orders: results ?? [] });
});

app.patch("/admin/orders/:id/status", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "INVALID_ID" }, 400);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON" }, 400);
  }

  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "VALIDATION_ERROR" }, 400);
  }

  const updated = await c.env.DB.prepare(
    "UPDATE orders SET status = ? WHERE id = ? RETURNING *"
  )
    .bind(parsed.data.status, id)
    .first();

  if (!updated) {
    return c.json({ error: "NOT_FOUND" }, 404);
  }

  return c.json({ order: updated });
});

app.get("/admin/reservations", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM reservations ORDER BY reservation_date DESC, reservation_time DESC, id DESC"
  ).all();
  return c.json({ reservations: results ?? [] });
});

app.patch("/admin/reservations/:id/status", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "INVALID_ID" }, 400);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_JSON" }, 400);
  }

  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "VALIDATION_ERROR" }, 400);
  }

  const updated = await c.env.DB.prepare(
    "UPDATE reservations SET status = ? WHERE id = ? RETURNING *"
  )
    .bind(parsed.data.status, id)
    .first();

  if (!updated) {
    return c.json({ error: "NOT_FOUND" }, 404);
  }

  return c.json({ reservation: updated });
});

app.get("/admin/reviews", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM reviews ORDER BY created_at DESC, id DESC"
  ).all();
  return c.json({ reviews: results ?? [] });
});

app.delete("/admin/reviews/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "INVALID_ID" }, 400);
  }

  const deleted = await c.env.DB.prepare(
    "DELETE FROM reviews WHERE id = ? RETURNING id"
  )
    .bind(id)
    .first();

  if (!deleted) {
    return c.json({ error: "NOT_FOUND" }, 404);
  }

  return c.json({ ok: true, id });
});
