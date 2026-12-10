import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { CAFE_INFO } from "../../shared/constants";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

export function ContactPage() {
  const { t, lang } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const whatsappUrl = `https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
    lang === "tr"
      ? "Merhaba Ivorya Cafe, size ulaşmak istiyorum."
      : "Hello Ivorya Cafe, I would like to get in touch."
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      name.trim().length < 2 ||
      !emailRegex.test(email.trim()) ||
      subject.trim().length < 2 ||
      message.trim().length < 10
    ) {
      setErrorMsg(t.contact.validationError);
      return;
    }

    setSubmitting(true);
    try {
      await api.sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title={t.seo.contactTitle} description={t.seo.contactDesc} />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.contact.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
              {t.contact.title}
            </h1>
            <p className="mt-3 text-base text-espresso-700 dark:text-ivory-300">
              {t.contact.subtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Info + Map */}
            <div className="space-y-6 lg:col-span-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
                  <MapPin className="h-5 w-5 text-caramel-600" aria-hidden="true" />
                  <h2 className="mt-3 text-sm font-semibold uppercase tracking-wider text-espresso-900 dark:text-ivory-50">
                    {t.contact.addressTitle}
                  </h2>
                  <p className="mt-1 text-sm text-espresso-700 dark:text-ivory-300">
                    {lang === "tr" ? CAFE_INFO.addressTr : CAFE_INFO.addressEn}
                  </p>
                </div>

                <div className="rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
                  <Clock className="h-5 w-5 text-caramel-600" aria-hidden="true" />
                  <h2 className="mt-3 text-sm font-semibold uppercase tracking-wider text-espresso-900 dark:text-ivory-50">
                    {t.contact.hoursTitle}
                  </h2>
                  <p className="mt-1 text-sm text-espresso-700 dark:text-ivory-300">
                    {lang === "tr" ? CAFE_INFO.hoursTr : CAFE_INFO.hoursEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ivory-200 bg-white p-5 dark:border-espresso-800 dark:bg-espresso-900">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-caramel-600" aria-hidden="true" />
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-espresso-700 dark:text-ivory-300">
                      {t.contact.phoneTitle}
                    </h2>
                    <a
                      href={`tel:${CAFE_INFO.phone.replace(/\s+/g, "")}`}
                      className="text-base font-bold text-espresso-900 hover:text-caramel-600 dark:text-ivory-50"
                    >
                      {CAFE_INFO.phone}
                    </a>
                  </div>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t.contact.whatsappCta}
                </a>
              </div>

              <div className="overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
                <iframe
                  title="Ivorya Cafe Google Maps"
                  src={CAFE_INFO.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0"
                />
              </div>
            </div>

            {/* Verified Contact Form */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
                {sent ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <CheckCircle2
                      className="h-14 w-14 text-sage-600"
                      aria-hidden="true"
                    />
                    <h2 className="mt-4 font-serif text-3xl font-bold text-espresso-900 dark:text-ivory-50">
                      {t.contact.sentTitle}
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-espresso-700 dark:text-ivory-300">
                      {t.contact.sentDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 rounded-full bg-espresso-900 px-6 py-2.5 text-sm font-semibold text-ivory-50 dark:bg-caramel-600"
                    >
                      {t.contact.send}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <h2 className="font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                      {t.contact.formTitle}
                    </h2>

                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                      >
                        {t.contact.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                      >
                        {t.contact.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                      >
                        {t.contact.subjectLabel}
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-espresso-800 dark:text-ivory-200"
                      >
                        {t.contact.messageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-espresso-900 dark:border-espresso-700 dark:bg-espresso-950 dark:text-ivory-100"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 px-6 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-espresso-800 disabled:opacity-60 dark:bg-caramel-600 dark:hover:bg-caramel-500"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? t.contact.sending : t.contact.send}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
