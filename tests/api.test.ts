import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { app } from "../functions/lib/app.ts";
import type { Env } from "../functions/lib/types.ts";

/**
 * Lightweight Cloudflare D1 adapter backed by Node's built-in node:sqlite
 * so we can run full SQL + Hono API integration tests against the exact
 * migrations (0001_init.sql & 0002_seed.sql).
 */
function createD1Adapter(db: DatabaseSync) {
  return {
    prepare(query: string) {
      let boundParams: unknown[] = [];
      const stmtApi = {
        bind(...params: unknown[]) {
          boundParams = params;
          return stmtApi;
        },
        async first<T = Record<string, unknown>>() {
          const stmt = db.prepare(query);
          const row = stmt.get(...(boundParams as never[])) as T | undefined;
          return row ?? null;
        },
        async all<T = Record<string, unknown>>() {
          const stmt = db.prepare(query);
          const results = stmt.all(...(boundParams as never[])) as T[];
          return { results, success: true, meta: {} };
        },
        async run() {
          const stmt = db.prepare(query);
          const info = stmt.run(...(boundParams as never[]));
          return { success: true, meta: info };
        },
      };
      return stmtApi;
    },
  } as unknown as D1Database;
}

function setupTestEnv(): { env: Env; db: DatabaseSync } {
  const db = new DatabaseSync(":memory:");
  const initSql = fs.readFileSync(
    path.resolve("migrations/0001_init.sql"),
    "utf8"
  );
  const seedSql = fs.readFileSync(
    path.resolve("migrations/0002_seed.sql"),
    "utf8"
  );
  db.exec(initSql);
  db.exec(seedSql);

  const env: Env = {
    DB: createD1Adapter(db),
    ADMIN_USERNAME: "admin",
    ADMIN_PASSWORD: "test-strong-password-123",
    ADMIN_SESSION_SECRET: "super-secret-hmac-key-at-least-32-characters-long",
    CAFE_HOURLY_CAPACITY: "20",
  };
  return { env, db };
}

describe("Ivorya Cafe API & D1 Integration Tests", () => {
  it("lists seeded products and filters by category and search", async () => {
    const { env } = setupTestEnv();

    const allRes = await app.fetch(new Request("http://localhost/api/products"), env);
    assert.equal(allRes.status, 200);
    const allData = (await allRes.json()) as { products: Array<{ category: string }> };
    assert.equal(allData.products.length, 9);

    const coffeeRes = await app.fetch(
      new Request("http://localhost/api/products?category=coffee&search=flat"),
      env
    );
    const coffeeData = (await coffeeRes.json()) as {
      products: Array<{ name: string }>;
    };
    assert.equal(coffeeData.products.length, 1);
    assert.match(coffeeData.products[0].name, /Flat White/);
  });

  it("validates reviews (rejects empty, bad rating, >500 chars) and accepts valid reviews", async () => {
    const { env } = setupTestEnv();

    const emptyRes = await app.fetch(
      new Request("http://localhost/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_name: "Ali", rating: 5, comment: "   " }),
      }),
      env
    );
    assert.equal(emptyRes.status, 400);

    const badRatingRes = await app.fetch(
      new Request("http://localhost/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: "Ali",
          rating: 7,
          comment: "Harika kahve",
        }),
      }),
      env
    );
    assert.equal(badRatingRes.status, 400);

    const longCommentRes = await app.fetch(
      new Request("http://localhost/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: "Ali",
          rating: 5,
          comment: "x".repeat(501),
        }),
      }),
      env
    );
    assert.equal(longCommentRes.status, 400);

    const validRes = await app.fetch(
      new Request("http://localhost/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: "Deniz",
          rating: 5,
          comment: "Tiramisu ve kahve muhteşemdi!",
        }),
      }),
      env
    );
    assert.equal(validRes.status, 201);
  });

  it("creates order with server-calculated total and NEVER stores card details", async () => {
    const { env, db } = setupTestEnv();

    // Even if malicious client tries sending card fields, they are stripped and never persisted
    const res = await app.fetch(
      new Request("http://localhost/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: "Ayşe Demir",
          customer_phone: "+905551112233",
          order_type: "pickup",
          notes: "Bardağı sıcak olsun",
          items: [
            { productId: 1, quantity: 2 }, // 135 * 2 = 270
            { productId: 5, quantity: 1 }, // 225 * 1 = 225
          ],
          cardNumber: "4532000011112222",
          cvv: "999",
        }),
      }),
      env
    );

    assert.equal(res.status, 201);
    const data = (await res.json()) as {
      order: { order_code: string; total_amount: number; status: string };
    };
    assert.match(data.order.order_code, /^IVR-\d{4}$/);
    assert.equal(data.order.total_amount, 495);
    assert.equal(data.order.status, "pending");

    const row = db
      .prepare("SELECT * FROM orders WHERE order_code = ?")
      .get(data.order.order_code) as Record<string, unknown>;
    assert.ok(row);
    const serialized = JSON.stringify(row);
    assert.equal(serialized.includes("4532000011112222"), false);
    assert.equal(serialized.includes("999"), false);
  });

  it("enforces hourly reservation capacity and rejects overflow with 409", async () => {
    const { env } = setupTestEnv();
    const futureDate = "2027-05-15";

    const r1 = await app.fetch(
      new Request("http://localhost/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: "Grup 1",
          customer_phone: "+905551002030",
          reservation_date: futureDate,
          reservation_time: "14:00",
          party_size: 12,
        }),
      }),
      env
    );
    assert.equal(r1.status, 201);

    const r2 = await app.fetch(
      new Request("http://localhost/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: "Grup 2",
          customer_phone: "+905551002031",
          reservation_date: futureDate,
          reservation_time: "14:00",
          party_size: 9, // 12 + 9 = 21 > 20 capacity!
        }),
      }),
      env
    );
    assert.equal(r2.status, 409);
    const errData = (await r2.json()) as { error: string; remainingSeats: number };
    assert.equal(errData.error, "CAPACITY_EXCEEDED");
    assert.equal(errData.remainingSeats, 8);
  });

  it("blocks unauthenticated admin routes and allows full admin workflow after login", async () => {
    const { env } = setupTestEnv();

    const unauth = await app.fetch(
      new Request("http://localhost/api/admin/orders"),
      env
    );
    assert.equal(unauth.status, 401);

    const loginRes = await app.fetch(
      new Request("http://localhost/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "admin",
          password: "test-strong-password-123",
        }),
      }),
      env
    );
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get("set-cookie");
    assert.ok(setCookie?.includes("ivorya_admin_session="));
    const cookieHeader = setCookie!.split(";")[0];

    // Create product
    const createProd = await app.fetch(
      new Request("http://localhost/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader,
        },
        body: JSON.stringify({
          name: "Cortado",
          name_en: "Cortado",
          category: "coffee",
          price: 120,
          description: "Eşit oranda espresso ve sıcak süt.",
          description_en: "Equal parts espresso and warm milk.",
          allergens: "Süt",
          image_url: "/images/coffee-latte.jpg",
        }),
      }),
      env
    );
    assert.equal(createProd.status, 201);
    const created = (await createProd.json()) as { product: { id: number } };

    // Update product price & description
    const patchProd = await app.fetch(
      new Request(`http://localhost/api/admin/products/${created.product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader,
        },
        body: JSON.stringify({
          price: 130,
          description: "Güncel Cortado açıklaması",
        }),
      }),
      env
    );
    assert.equal(patchProd.status, 200);

    // Update order status
    const patchOrder = await app.fetch(
      new Request("http://localhost/api/admin/orders/1/status", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookieHeader,
        },
        body: JSON.stringify({ status: "completed" }),
      }),
      env
    );
    assert.equal(patchOrder.status, 200);

    // Delete review
    const delReview = await app.fetch(
      new Request("http://localhost/api/admin/reviews/1", {
        method: "DELETE",
        headers: { Cookie: cookieHeader },
      }),
      env
    );
    assert.equal(delReview.status, 200);

    // Delete created product
    const delProd = await app.fetch(
      new Request(`http://localhost/api/admin/products/${created.product.id}`, {
        method: "DELETE",
        headers: { Cookie: cookieHeader },
      }),
      env
    );
    assert.equal(delProd.status, 200);
  });
});
