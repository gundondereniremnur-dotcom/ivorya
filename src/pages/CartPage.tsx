import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { OrderType } from "../../shared/types";
import { SEO } from "../components/SEO";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

interface CompletedOrderState {
  order_code: string;
  customer_name: string;
  total_amount: number;
}

export function CartPage() {
  const { t, lang } = useLanguage();
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("pickup");
  const [notes, setNotes] = useState("");

  // Demo-only simulated card fields: kept purely in ephemeral UI state,
  // NEVER included in API payloads, logs, localStorage, or database.
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<CompletedOrderState | null>(
    null
  );

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const digitsOnly = cardNumber.replace(/\s/g, "");
    const expiryValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);
    const cvvValid = /^\d{3,4}$/.test(cvv);

    if (
      cardHolder.trim().length < 2 ||
      digitsOnly.length !== 16 ||
      !expiryValid ||
      !cvvValid
    ) {
      setErrorMsg(t.cart.cardValidationError);
      return;
    }

    setSubmitting(true);
    try {
      // Strictly send ONLY order metadata and product IDs/quantities — NO card data!
      const res = await api.createOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        order_type: orderType,
        notes: notes.trim(),
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      });

      // Immediately wipe simulated card fields from memory
      setCardHolder("");
      setCardNumber("");
      setExpiry("");
      setCvv("");
      clearCart();
      setCompletedOrder({
        order_code: res.order.order_code,
        customer_name: res.order.customer_name,
        total_amount: res.order.total_amount,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <>
        <SEO title={t.seo.cartTitle} description={t.seo.cartDesc} />
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="rounded-3xl border border-ivory-200 bg-white p-8 shadow-sm sm:p-12 dark:border-espresso-800 dark:bg-espresso-900">
              <CheckCircle2
                className="mx-auto h-16 w-16 text-sage-600"
                aria-hidden="true"
              />
              <h1 className="mt-5 font-serif text-4xl font-bold text-espresso-950 dark:text-ivory-50">
                {t.cart.successTitle}
              </h1>
              <p className="mt-3 text-base text-espresso-700 dark:text-ivory-300">
                {t.cart.successSubtitle}
              </p>

              <div className="mt-6 rounded-2xl bg-ivory-100 p-5 dark:bg-espresso-950">
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-700 dark:text-ivory-300">
                  {t.cart.orderCodeLabel}
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-caramel-600 dark:text-caramel-500">
                  {completedOrder.order_code}
                </p>
                <p className="mt-2 text-sm text-espresso-800 dark:text-ivory-200">
                  {completedOrder.customer_name} · {completedOrder.total_amount}{" "}
                  {t.common.currency}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/"
                  className="rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
                >
                  {t.cart.backHome}
                </Link>
                <Link
                  to="/menu"
                  className="rounded-full border border-ivory-300 px-6 py-3 text-sm font-semibold text-espresso-900 dark:border-espresso-700 dark:text-ivory-100"
                >
                  {t.cart.browseMenu}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SEO title={t.seo.cartTitle} description={t.seo.cartDesc} />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.cart.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
              {t.cart.title}
            </h1>
          </div>

          {items.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ivory-300 bg-white/80 px-6 py-16 text-center dark:border-espresso-700 dark:bg-espresso-900/60">
              <ShoppingBag
                className="h-12 w-12 text-caramel-600"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.cart.emptyTitle}
              </h2>
              <p className="mt-2 max-w-md text-sm text-espresso-700 dark:text-ivory-300">
                {t.cart.emptyDesc}
              </p>
              <Link
                to="/menu"
                className="mt-6 rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
              >
                {t.cart.browseMenu}
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              {/* Cart Items */}
              <div className="space-y-4 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                    {t.cart.itemsTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                  >
                    {t.cart.clearCart}
                  </button>
                </div>

                {items.map((item) => {
                  const displayName = lang === "en" ? item.nameEn : item.name;
                  return (
                    <div
                      key={item.productId}
                      className="flex items-center gap-4 rounded-2xl border border-ivory-200 bg-white p-4 dark:border-espresso-800 dark:bg-espresso-900"
                    >
                      <img
                        src={item.imageUrl}
                        alt={displayName}
                        width={80}
                        height={80}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-serif text-lg font-bold text-espresso-900 dark:text-ivory-50">
                          {displayName}
                        </h3>
                        <p className="text-sm font-semibold text-caramel-600 dark:text-caramel-500">
                          {item.price} {t.common.currency}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-ivory-300 text-espresso-900 hover:bg-ivory-100 dark:border-espresso-700 dark:text-ivory-100 dark:hover:bg-espresso-800"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-ivory-300 text-espresso-900 hover:bg-ivory-100 dark:border-espresso-700 dark:text-ivory-100 dark:hover:bg-espresso-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="text-base font-bold text-espresso-950 dark:text-ivory-50">
                          {(item.price * item.quantity).toFixed(0)} {t.common.currency}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`${t.cart.remove} ${displayName}`}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline dark:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="rounded-2xl border border-ivory-200 bg-ivory-100/70 p-5 dark:border-espresso-800 dark:bg-espresso-900">
                  <div className="flex justify-between text-sm text-espresso-700 dark:text-ivory-300">
                    <span>{t.cart.subtotal}</span>
                    <span>
                      {subtotal.toFixed(0)} {t.common.currency}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between text-sm text-espresso-700 dark:text-ivory-300">
                    <span>{t.cart.serviceFee}</span>
                    <span className="font-medium text-sage-600">{t.cart.free}</span>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-ivory-300 pt-3 text-lg font-bold text-espresso-950 dark:border-espresso-700 dark:text-ivory-50">
                    <span>{t.cart.total}</span>
                    <span>
                      {subtotal.toFixed(0)} {t.common.currency}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order & Demo Payment Form */}
              <div className="lg:col-span-6">
                <form
                  onSubmit={handleCheckout}
                  className="space-y-6 rounded-3xl border border-ivory-200 bg-white p-6 shadow-xs sm:p-8 dark:border-espresso-800 dark:bg-espresso-900"
                >
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                      {t.cart.customerTitle}
                    </h2>
                    <div className="mt-4 space-y-4">
                      <div>
                        <label
                          htmlFor="order-type"
                          className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                        >
                          {t.cart.orderTypeLabel}
                        </label>
                        <select
                          id="order-type"
                          value={orderType}
                          onChange={(e) => setOrderType(e.target.value as OrderType)}
                          className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                        >
                          <option value="pickup">{t.cart.orderTypes.pickup}</option>
                          <option value="table">{t.cart.orderTypes.table}</option>
                          <option value="delivery">{t.cart.orderTypes.delivery}</option>
                        </select>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="order-name"
                            className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                          >
                            {t.cart.nameLabel}
                          </label>
                          <input
                            id="order-name"
                            type="text"
                            required
                            minLength={2}
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="order-phone"
                            className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                          >
                            {t.cart.phoneLabel}
                          </label>
                          <input
                            id="order-phone"
                            type="tel"
                            required
                            minLength={7}
                            placeholder="+90 5XX XXX XX XX"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="order-notes"
                          className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                        >
                          {t.cart.notesLabel}
                        </label>
                        <input
                          id="order-notes"
                          type="text"
                          maxLength={300}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Simulated Payment Form (NEVER persisted) */}
                  <div className="border-t border-ivory-200 pt-5 dark:border-espresso-800">
                    <div className="flex items-center gap-2">
                      <CreditCard
                        className="h-5 w-5 text-caramel-600"
                        aria-hidden="true"
                      />
                      <h2 className="font-serif text-xl font-bold text-espresso-900 dark:text-ivory-50">
                        {t.cart.paymentTitle}
                      </h2>
                    </div>

                    <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <p>{t.cart.paymentNotice}</p>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div>
                        <label
                          htmlFor="demo-card-holder"
                          className="block text-xs font-medium text-espresso-800 dark:text-ivory-200"
                        >
                          {t.cart.cardHolderLabel}
                        </label>
                        <input
                          id="demo-card-holder"
                          type="text"
                          autoComplete="off"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="demo-card-number"
                          className="block text-xs font-medium text-espresso-800 dark:text-ivory-200"
                        >
                          {t.cart.cardNumberLabel}
                        </label>
                        <input
                          id="demo-card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="0000 0000 0000 0000"
                          value={cardNumber}
                          onChange={(e) =>
                            setCardNumber(formatCardInput(e.target.value))
                          }
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 font-mono text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="demo-card-expiry"
                            className="block text-xs font-medium text-espresso-800 dark:text-ivory-200"
                          >
                            {t.cart.expiryLabel}
                          </label>
                          <input
                            id="demo-card-expiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="12/28"
                            value={expiry}
                            onChange={(e) =>
                              setExpiry(formatExpiryInput(e.target.value))
                            }
                            className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 font-mono text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="demo-card-cvv"
                            className="block text-xs font-medium text-espresso-800 dark:text-ivory-200"
                          >
                            {t.cart.cvvLabel}
                          </label>
                          <input
                            id="demo-card-cvv"
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={4}
                            placeholder="123"
                            value={cvv}
                            onChange={(e) =>
                              setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                            }
                            className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2 font-mono text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-espresso-900 px-6 py-3.5 text-sm font-semibold text-ivory-50 transition hover:bg-espresso-800 disabled:opacity-60 dark:bg-caramel-600 dark:hover:bg-caramel-500"
                  >
                    {submitting
                      ? t.cart.placingOrder
                      : `${t.cart.placeOrder} · ${subtotal.toFixed(0)} ${t.common.currency}`}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
