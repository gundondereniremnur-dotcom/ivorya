import { useEffect, useState, type FormEvent } from "react";
import { Calendar, CheckCircle2, Clock, Users } from "lucide-react";
import { DEFAULT_HOURLY_CAPACITY } from "../../shared/constants";
import type { ReservationRecord, TimeSlotAvailability } from "../../shared/types";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ReservationPage() {
  const { t } = useLanguage();
  const today = getTodayDateString();

  const [date, setDate] = useState(today);
  const [partySize, setPartySize] = useState(2);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<TimeSlotAvailability[]>([]);
  const [maxCapacity, setMaxCapacity] = useState(DEFAULT_HOURLY_CAPACITY);
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ReservationRecord | null>(null);

  const fetchAvailability = async (targetDate: string) => {
    setLoadingSlots(true);
    try {
      const data = await api.getAvailability(targetDate);
      setSlots(data.slots);
      setMaxCapacity(data.maxCapacity);
      setSelectedTime((prev) => {
        const stillValid = data.slots.find(
          (s) => s.time === prev && s.remainingSeats >= partySize
        );
        if (stillValid) return prev;
        const firstAvailable = data.slots.find(
          (s) => s.remainingSeats >= partySize
        );
        return firstAvailable?.time ?? "";
      });
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    void fetchAvailability(date);
  }, [date]);

  useEffect(() => {
    if (!slots.length) return;
    const current = slots.find((s) => s.time === selectedTime);
    if (!current || current.remainingSeats < partySize) {
      const nextAvailable = slots.find((s) => s.remainingSeats >= partySize);
      setSelectedTime(nextAvailable?.time ?? "");
    }
  }, [partySize, slots]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedTime) {
      setErrorMsg(
        "Seçilen tarih ve kişi sayısı için uygun bir saat dilimi bulunamadı."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createReservation({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        reservation_date: date,
        reservation_time: selectedTime,
        party_size: partySize,
        notes: notes.trim(),
      });
      setConfirmed(res.reservation);
      void fetchAvailability(date);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.errorGeneric);
      void fetchAvailability(date);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title={t.seo.reservationTitle} description={t.seo.reservationDesc} />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.reservation.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
              {t.reservation.title}
            </h1>
            <p className="mt-3 text-base text-espresso-700 dark:text-ivory-300">
              {t.reservation.subtitle}
            </p>
            <p className="mt-2 text-xs font-medium text-caramel-600 dark:text-caramel-500">
              {t.reservation.capacityInfo}: {maxCapacity} {t.reservation.personUnit}
            </p>
          </div>

          {confirmed ? (
            <div className="mt-10 rounded-3xl border border-ivory-200 bg-white p-8 text-center shadow-sm dark:border-espresso-800 dark:bg-espresso-900">
              <CheckCircle2
                className="mx-auto h-14 w-14 text-sage-600"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-serif text-3xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.reservation.successTitle}
              </h2>
              <p className="mt-2 text-sm text-espresso-700 dark:text-ivory-300">
                {t.reservation.successCode}:{" "}
                <strong className="font-mono text-base text-espresso-950 dark:text-ivory-50">
                  {confirmed.reservation_code}
                </strong>
              </p>
              <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 rounded-2xl bg-ivory-50 p-4 text-sm dark:bg-espresso-950">
                <div>
                  <span className="block text-xs text-espresso-700/70 dark:text-ivory-300/70">
                    {t.reservation.dateLabel}
                  </span>
                  <strong className="font-semibold">{confirmed.reservation_date}</strong>
                </div>
                <div>
                  <span className="block text-xs text-espresso-700/70 dark:text-ivory-300/70">
                    <Clock className="mx-auto inline h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <strong className="font-semibold">{confirmed.reservation_time}</strong>
                </div>
                <div>
                  <span className="block text-xs text-espresso-700/70 dark:text-ivory-300/70">
                    {t.reservation.partySizeLabel}
                  </span>
                  <strong className="font-semibold">
                    {confirmed.party_size} {t.reservation.personUnit}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  setNotes("");
                }}
                className="mt-7 rounded-full bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
              >
                {t.reservation.newReservation}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-10 grid gap-8 rounded-3xl border border-ivory-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12 dark:border-espresso-800 dark:bg-espresso-900"
            >
              {/* Left: Date, Party Size, Time Slots */}
              <div className="space-y-6 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="res-date"
                      className="flex items-center gap-1.5 text-sm font-medium text-espresso-800 dark:text-ivory-200"
                    >
                      <Calendar className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                      {t.reservation.dateLabel}
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={today}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-party"
                      className="flex items-center gap-1.5 text-sm font-medium text-espresso-800 dark:text-ivory-200"
                    >
                      <Users className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                      {t.reservation.partySizeLabel}
                    </label>
                    <select
                      id="res-party"
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                        <option key={n} value={n}>
                          {n} {t.reservation.personUnit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-espresso-800 dark:text-ivory-200">
                    {t.reservation.slotLabel}
                  </span>
                  {loadingSlots ? (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <div
                          key={n}
                          className="h-14 animate-pulse rounded-xl bg-ivory-200 dark:bg-espresso-800"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {slots.map((slot) => {
                        const isFull = slot.remainingSeats === 0;
                        const isInsufficient = slot.remainingSeats < partySize;
                        const disabled = isFull || isInsufficient;
                        const active = selectedTime === slot.time && !disabled;

                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={disabled}
                            onClick={() => setSelectedTime(slot.time)}
                            className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                              active
                                ? "border-espresso-900 bg-espresso-900 text-ivory-50 dark:border-caramel-500 dark:bg-caramel-600"
                                : disabled
                                ? "cursor-not-allowed border-ivory-200 bg-ivory-100/60 text-espresso-700/40 dark:border-espresso-800 dark:bg-espresso-950/50 dark:text-ivory-300/35"
                                : "border-ivory-300 bg-ivory-50 text-espresso-900 hover:border-caramel-600 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                            }`}
                          >
                            <span className="text-sm font-bold">{slot.time}</span>
                            <span className="text-[11px] opacity-85">
                              {isFull
                                ? t.reservation.slotFull
                                : isInsufficient
                                ? `${slot.remainingSeats} (${t.reservation.slotInsufficient})`
                                : `${slot.remainingSeats} ${t.reservation.seatsLeft}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Guest Details */}
              <div className="space-y-4 lg:col-span-5">
                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.reservation.nameLabel}
                  </label>
                  <input
                    id="res-name"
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
                    htmlFor="res-phone"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.reservation.phoneLabel}
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    minLength={7}
                    placeholder="+90 5XX XXX XX XX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-email"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.reservation.emailLabel}
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-notes"
                    className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                  >
                    {t.reservation.notesLabel}
                  </label>
                  <textarea
                    id="res-notes"
                    rows={3}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedTime}
                  className="w-full rounded-xl bg-espresso-900 px-6 py-3.5 text-sm font-semibold text-ivory-50 transition hover:bg-espresso-800 disabled:opacity-60 dark:bg-caramel-600 dark:hover:bg-caramel-500"
                >
                  {submitting ? t.reservation.submitting : t.reservation.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
