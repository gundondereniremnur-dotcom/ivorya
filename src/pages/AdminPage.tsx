import { useEffect, useState, type FormEvent } from "react";
import {
  Calendar,
  Edit3,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
} from "lucide-react";
import {
  AVAILABLE_IMAGES,
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
} from "../../shared/constants";
import type {
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ReservationRecord,
  Review,
} from "../../shared/types";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

type AdminTab = "products" | "orders" | "reservations" | "reviews";

export function AdminPage() {
  const { t, lang } = useLanguage();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<string>("");

  // Login form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [overview, setOverview] = useState({
    products: 0,
    activeOrders: 0,
    activeReservations: 0,
    reviews: 0,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // New Product form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProd, setNewProd] = useState({
    name: "",
    name_en: "",
    category: "coffee" as ProductCategory,
    price: 150,
    description: "",
    description_en: "",
    allergens: "Yok",
    allergens_en: "None",
    image_url: AVAILABLE_IMAGES[0],
    featured: false,
    available: true,
  });

  // Edit Product state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDesc, setEditDesc] = useState<string>("");
  const [editDescEn, setEditDescEn] = useState<string>("");

  const loadAllAdminData = async () => {
    try {
      const [ov, pr, ord, resv, rev] = await Promise.all([
        api.admin.overview(),
        api.admin.getProducts(),
        api.admin.getOrders(),
        api.admin.getReservations(),
        api.admin.getReviews(),
      ]);
      setOverview(ov);
      setProducts(pr.products);
      setOrders(ord.orders);
      setReservations(resv.reservations);
      setReviews(rev.reviews);
    } catch {
      // handled on auth check
    }
  };

  useEffect(() => {
    api.admin
      .me()
      .then((res) => {
        setAuthenticated(res.authenticated);
        setAdminUser(res.username ?? "");
        if (res.authenticated) {
          void loadAllAdminData();
        }
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await api.admin.login(username.trim(), password);
      setAuthenticated(res.authenticated);
      setAdminUser(res.username);
      setPassword("");
      await loadAllAdminData();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.admin.logout();
    setAuthenticated(false);
    setAdminUser("");
  };

  const notify = (msg: string) => {
    setActionMsg(msg);
    window.setTimeout(() => setActionMsg(null), 3000);
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.admin.createProduct(newProd);
      setShowAddForm(false);
      setNewProd({
        name: "",
        name_en: "",
        category: "coffee",
        price: 150,
        description: "",
        description_en: "",
        allergens: "Yok",
        allergens_en: "None",
        image_url: AVAILABLE_IMAGES[0],
        featured: false,
        available: true,
      });
      await loadAllAdminData();
      notify(lang === "tr" ? "Ürün eklendi." : "Product created.");
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setEditPrice(p.price);
    setEditDesc(p.description);
    setEditDescEn(p.description_en);
  };

  const handleSaveEdit = async (id: number) => {
    try {
      await api.admin.updateProduct(id, {
        price: Number(editPrice),
        description: editDesc.trim(),
        description_en: editDescEn.trim(),
      });
      setEditingId(null);
      await loadAllAdminData();
      notify(lang === "tr" ? "Ürün güncellendi." : "Product updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await api.admin.deleteProduct(id);
      await loadAllAdminData();
      notify(lang === "tr" ? "Ürün silindi." : "Product deleted.");
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const handleOrderStatus = async (id: number, status: OrderStatus) => {
    try {
      await api.admin.updateOrderStatus(id, status);
      await loadAllAdminData();
      notify(lang === "tr" ? "Sipariş durumu güncellendi." : "Order status updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const handleReservationStatus = async (id: number, status: OrderStatus) => {
    try {
      await api.admin.updateReservationStatus(id, status);
      await loadAllAdminData();
      notify(
        lang === "tr" ? "Rezervasyon durumu güncellendi." : "Reservation status updated."
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const handleDeleteReview = async (id: number) => {
    try {
      await api.admin.deleteReview(id);
      await loadAllAdminData();
      notify(lang === "tr" ? "Yorum silindi." : "Review deleted.");
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric);
    }
  };

  const statusBadgeClass = (status: OrderStatus) => {
    if (status === "completed") {
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    }
    if (status === "preparing") {
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
    }
    return "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200";
  };

  if (checkingAuth) {
    return (
      <div className="py-24 text-center text-sm text-espresso-700 dark:text-ivory-300">
        {t.common.loading}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <>
        <SEO title={t.seo.adminTitle} description={t.seo.adminDesc} />
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-md px-4">
            <form
              onSubmit={handleLogin}
              className="rounded-3xl border border-ivory-200 bg-white p-8 shadow-sm dark:border-espresso-800 dark:bg-espresso-900"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-espresso-900 text-ivory-50 dark:bg-caramel-600">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="mt-4 text-center font-serif text-3xl font-bold text-espresso-950 dark:text-ivory-50">
                {t.admin.loginTitle}
              </h1>
              <p className="mt-2 text-center text-sm text-espresso-700 dark:text-ivory-300">
                {t.admin.loginSubtitle}
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-user"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.admin.usernameLabel}
                  </label>
                  <input
                    id="admin-user"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-pass"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.admin.passwordLabel}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                {loginError && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full rounded-xl bg-espresso-900 px-5 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-espresso-800 disabled:opacity-60 dark:bg-caramel-600 dark:hover:bg-caramel-500"
                >
                  {loggingIn ? t.common.loading : t.admin.loginBtn}
                </button>
              </div>
            </form>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SEO title={t.seo.adminTitle} description={t.seo.adminDesc} />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
                {t.admin.eyebrow} · {adminUser}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-bold text-espresso-950 sm:text-4xl dark:text-ivory-50">
                {t.admin.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-ivory-300 bg-white px-4 py-2 text-sm font-semibold text-espresso-900 transition hover:border-red-500 hover:text-red-600 dark:border-espresso-700 dark:bg-espresso-900 dark:text-ivory-100"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t.admin.logoutBtn}
            </button>
          </div>

          {actionMsg && (
            <div
              role="status"
              className="mt-4 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-medium text-white"
            >
              {actionMsg}
            </div>
          )}

          {/* Overview Cards */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
              <Package className="h-5 w-5 text-caramel-600" aria-hidden="true" />
              <p className="mt-2 text-2xl font-bold text-espresso-950 dark:text-ivory-50">
                {overview.products}
              </p>
              <p className="text-xs text-espresso-700 dark:text-ivory-300">
                {t.admin.stats.products}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
              <ShoppingBag className="h-5 w-5 text-caramel-600" aria-hidden="true" />
              <p className="mt-2 text-2xl font-bold text-espresso-950 dark:text-ivory-50">
                {overview.activeOrders}
              </p>
              <p className="text-xs text-espresso-700 dark:text-ivory-300">
                {t.admin.stats.activeOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
              <Calendar className="h-5 w-5 text-caramel-600" aria-hidden="true" />
              <p className="mt-2 text-2xl font-bold text-espresso-950 dark:text-ivory-50">
                {overview.activeReservations}
              </p>
              <p className="text-xs text-espresso-700 dark:text-ivory-300">
                {t.admin.stats.activeReservations}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
              <MessageSquare className="h-5 w-5 text-caramel-600" aria-hidden="true" />
              <p className="mt-2 text-2xl font-bold text-espresso-950 dark:text-ivory-50">
                {overview.reviews}
              </p>
              <p className="text-xs text-espresso-700 dark:text-ivory-300">
                {t.admin.stats.reviews}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8 flex flex-wrap gap-2 border-b border-ivory-200 pb-4 dark:border-espresso-800">
            {(["products", "orders", "reservations", "reviews"] as AdminTab[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "bg-espresso-900 text-ivory-50 dark:bg-caramel-600"
                      : "bg-white text-espresso-800 hover:bg-ivory-100 dark:bg-espresso-900 dark:text-ivory-200"
                  }`}
                >
                  {t.admin.tabs[tab]}
                </button>
              )
            )}
          </div>

          {/* Tab 1: Products CRUD */}
          {activeTab === "products" && (
            <div className="mt-6 space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full bg-espresso-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.admin.addProduct}
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleCreateProduct}
                  className="grid gap-4 rounded-2xl border border-ivory-200 bg-white p-6 sm:grid-cols-2 dark:border-espresso-800 dark:bg-espresso-900"
                >
                  <input
                    type="text"
                    required
                    placeholder="Ürün Adı (TR)"
                    value={newProd.name}
                    onChange={(e) =>
                      setNewProd({ ...newProd, name: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <input
                    type="text"
                    placeholder="Product Name (EN)"
                    value={newProd.name_en}
                    onChange={(e) =>
                      setNewProd({ ...newProd, name_en: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <select
                    value={newProd.category}
                    onChange={(e) =>
                      setNewProd({
                        ...newProd,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.menu.categories[cat]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Fiyat (₺)"
                    value={newProd.price}
                    onChange={(e) =>
                      setNewProd({ ...newProd, price: Number(e.target.value) })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Açıklama (TR)"
                    value={newProd.description}
                    onChange={(e) =>
                      setNewProd({ ...newProd, description: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description (EN)"
                    value={newProd.description_en}
                    onChange={(e) =>
                      setNewProd({ ...newProd, description_en: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <input
                    type="text"
                    placeholder="Alerjenler (TR)"
                    value={newProd.allergens}
                    onChange={(e) =>
                      setNewProd({ ...newProd, allergens: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  />
                  <select
                    value={newProd.image_url}
                    onChange={(e) =>
                      setNewProd({ ...newProd, image_url: e.target.value })
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                  >
                    {AVAILABLE_IMAGES.map((img) => (
                      <option key={img} value={img}>
                        {img}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-4 sm:col-span-2">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={newProd.featured}
                        onChange={(e) =>
                          setNewProd({ ...newProd, featured: e.target.checked })
                        }
                      />
                      Öne Çıkan
                    </label>
                    <button
                      type="submit"
                      className="ml-auto rounded-xl bg-sage-600 px-5 py-2 text-sm font-semibold text-white"
                    >
                      {t.admin.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="rounded-xl border border-ivory-300 px-4 py-2 text-sm dark:border-espresso-700"
                    >
                      {t.admin.cancel}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-4 rounded-2xl border border-ivory-200 bg-white p-4 sm:flex-row sm:items-center dark:border-espresso-800 dark:bg-espresso-900"
                  >
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-lg font-bold text-espresso-950 dark:text-ivory-50">
                          {p.name}
                        </h2>
                        <span className="rounded-full bg-ivory-100 px-2.5 py-0.5 text-xs font-medium dark:bg-espresso-800">
                          {t.menu.categories[p.category]}
                        </span>
                      </div>

                      {editingId === p.id ? (
                        <div className="mt-2 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            <input
                              type="number"
                              min={1}
                              value={editPrice}
                              onChange={(e) => setEditPrice(Number(e.target.value))}
                              className="w-28 rounded-lg border border-ivory-300 bg-ivory-50 px-2.5 py-1 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                            />
                            <input
                              type="text"
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="min-w-60 flex-1 rounded-lg border border-ivory-300 bg-ivory-50 px-2.5 py-1 text-sm dark:border-espresso-700 dark:bg-espresso-950"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(p.id)}
                              className="rounded-lg bg-sage-600 px-3 py-1 text-xs font-semibold text-white"
                            >
                              {t.admin.save}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded-lg border border-ivory-300 px-3 py-1 text-xs dark:border-espresso-700"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-espresso-700 dark:text-ivory-300">
                            {p.description}
                          </p>
                          <p className="text-sm font-bold text-caramel-600 dark:text-caramel-500">
                            {p.price} {t.common.currency}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 px-3 py-2 text-xs font-semibold hover:border-caramel-600 dark:border-espresso-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.admin.editProduct}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.admin.delete}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Orders */}
          {activeTab === "orders" && (
            <div className="mt-6 space-y-4">
              {orders.map((ord) => {
                let parsedItems: OrderItemSnapshot[] = [];
                try {
                  parsedItems = JSON.parse(ord.items_json) as OrderItemSnapshot[];
                } catch {
                  parsedItems = [];
                }

                return (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-caramel-600">
                            {ord.order_code}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(
                              ord.status
                            )}`}
                          >
                            {t.admin.statuses[ord.status]}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-espresso-900 dark:text-ivory-50">
                          {ord.customer_name} · {ord.customer_phone}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-espresso-950 dark:text-ivory-50">
                          {ord.total_amount} {t.common.currency}
                        </span>
                        <select
                          aria-label={`Order ${ord.order_code} status`}
                          value={ord.status}
                          onChange={(e) =>
                            handleOrderStatus(ord.id, e.target.value as OrderStatus)
                          }
                          className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold dark:border-espresso-700 dark:bg-espresso-950"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {t.admin.statuses[s]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <ul className="mt-3 flex flex-wrap gap-2 text-xs text-espresso-700 dark:text-ivory-300">
                      {parsedItems.map((it, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg bg-ivory-100 px-2.5 py-1 dark:bg-espresso-800"
                        >
                          {it.quantity}× {it.name} ({it.lineTotal} {t.common.currency})
                        </li>
                      ))}
                    </ul>
                    {ord.notes && (
                      <p className="mt-2 text-xs italic text-espresso-700 dark:text-ivory-300">
                        Not: {ord.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 3: Reservations */}
          {activeTab === "reservations" && (
            <div className="mt-6 space-y-4">
              {reservations.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-caramel-600">
                        {r.reservation_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(
                          r.status
                        )}`}
                      >
                        {t.admin.statuses[r.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-espresso-900 dark:text-ivory-50">
                      {r.customer_name} · {r.customer_phone}
                    </p>
                    <p className="mt-1 text-xs text-espresso-700 dark:text-ivory-300">
                      {r.reservation_date} · {r.reservation_time} · {r.party_size}{" "}
                      {t.reservation.personUnit}
                      {r.notes ? ` · "${r.notes}"` : ""}
                    </p>
                  </div>

                  <select
                    aria-label={`Reservation ${r.reservation_code} status`}
                    value={r.status}
                    onChange={(e) =>
                      handleReservationStatus(r.id, e.target.value as OrderStatus)
                    }
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold dark:border-espresso-700 dark:bg-espresso-950"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t.admin.statuses[s]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* Tab 4: Reviews Moderation */}
          {activeTab === "reviews" && (
            <div className="mt-6 space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-espresso-950 dark:text-ivory-50">
                        {rev.author_name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-espresso-700 dark:text-ivory-300">
                      {rev.comment}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.admin.delete}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
