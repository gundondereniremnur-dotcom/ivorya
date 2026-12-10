import { Link } from "react-router-dom";
import { Coffee, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { CAFE_INFO } from "../../shared/constants";
import { useLanguage } from "../context/LanguageContext";

export function Footer() {
  const { t, lang } = useLanguage();
  const whatsappUrl = `https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
    lang === "tr"
      ? "Merhaba Ivorya Cafe, sipariş/rezervasyon hakkında bilgi almak istiyorum."
      : "Hello Ivorya Cafe, I would like information about ordering/reservations."
  )}`;

  return (
    <footer className="border-t border-ivory-200 bg-ivory-100 text-espresso-800 dark:border-espresso-800 dark:bg-espresso-950 dark:text-ivory-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-espresso-900 text-ivory-50 dark:bg-caramel-600">
              <Coffee className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
              Ivorya Cafe
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-espresso-700 dark:text-ivory-300">
            {t.footer.aboutText}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-espresso-900 dark:text-ivory-50">
            {t.footer.quickLinks}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/menu" className="hover:text-caramel-600 dark:hover:text-caramel-500">
                {t.nav.menu}
              </Link>
            </li>
            <li>
              <Link to="/reservation" className="hover:text-caramel-600 dark:hover:text-caramel-500">
                {t.nav.reservation}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-caramel-600 dark:hover:text-caramel-500">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-caramel-600 dark:hover:text-caramel-500">
                {t.nav.contact}
              </Link>
            </li>
            <li>
              <Link to="/admin" className="text-espresso-700/80 hover:text-caramel-600 dark:text-ivory-300/80">
                {t.nav.admin}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Hours */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-espresso-900 dark:text-ivory-50">
            {t.footer.hours}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-espresso-700 dark:text-ivory-300">
            <li>{lang === "tr" ? CAFE_INFO.hoursTr : CAFE_INFO.hoursEn}</li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
              <span>{lang === "tr" ? CAFE_INFO.addressTr : CAFE_INFO.addressEn}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
              <a href={`tel:${CAFE_INFO.phone.replace(/\s+/g, "")}`} className="hover:text-caramel-600">
                {CAFE_INFO.phone}
              </a>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-espresso-900 dark:text-ivory-50">
            {t.footer.followUs}
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm font-medium text-espresso-900 transition hover:border-caramel-600 dark:border-espresso-700 dark:bg-espresso-900 dark:text-ivory-100"
            >
              <Instagram className="h-4 w-4 text-caramel-600" aria-hidden="true" />
              @{CAFE_INFO.instagramHandle}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t.footer.whatsappOrder}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-ivory-200 py-5 text-center text-xs text-espresso-700 dark:border-espresso-800 dark:text-ivory-300">
        © {new Date().getFullYear()} Ivorya Cafe. {t.footer.rights}
      </div>
    </footer>
  );
}
