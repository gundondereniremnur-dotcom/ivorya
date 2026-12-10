import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Coffee,
  Instagram,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  X,
} from "lucide-react";
import { CAFE_INFO } from "../../shared/constants";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

export function Header() {
  const { t, lang, toggleLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems = [
    { to: "/", label: t.nav.home, end: true },
    { to: "/menu", label: t.nav.menu },
    { to: "/about", label: t.nav.about },
    { to: "/reservation", label: t.nav.reservation },
    { to: "/contact", label: t.nav.contact },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors px-2 py-1 rounded-md ${
      isActive
        ? "text-caramel-600 dark:text-caramel-500 font-semibold"
        : "text-espresso-800 hover:text-caramel-600 dark:text-ivory-200 dark:hover:text-caramel-500"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-200/80 bg-ivory-50/90 backdrop-blur-md dark:border-espresso-800 dark:bg-espresso-950/90">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-espresso-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ivory-50"
      >
        {t.skipToContent}
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-espresso-900 dark:text-ivory-50"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso-900 text-ivory-50 shadow-sm dark:bg-caramel-600">
            <Coffee className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-serif text-2xl font-bold tracking-tight">
            Ivorya
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Instagram */}
          <a
            href={CAFE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @ivoryacafe"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-ivory-300 text-espresso-800 transition hover:border-caramel-600 hover:text-caramel-600 sm:inline-flex dark:border-espresso-700 dark:text-ivory-200 dark:hover:border-caramel-500 dark:hover:text-caramel-500"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
          </a>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={t.common.langToggle}
            className="inline-flex h-9 items-center justify-center rounded-full border border-ivory-300 px-3 text-xs font-semibold tracking-wide text-espresso-900 transition hover:border-caramel-600 hover:text-caramel-600 dark:border-espresso-700 dark:text-ivory-100 dark:hover:border-caramel-500"
          >
            {lang === "tr" ? "EN" : "TR"}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.common.themeToggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory-300 text-espresso-900 transition hover:border-caramel-600 hover:text-caramel-600 dark:border-espresso-700 dark:text-ivory-100 dark:hover:border-caramel-500"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Cart CTA */}
          <Link
            to="/cart"
            aria-label={`${t.nav.cart} (${itemCount})`}
            className="relative inline-flex h-9 items-center gap-2 rounded-full bg-espresso-900 px-3.5 text-sm font-medium text-ivory-50 transition hover:bg-espresso-800 dark:bg-caramel-600 dark:hover:bg-caramel-500"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel-500 px-1.5 text-[11px] font-bold text-white dark:bg-espresso-950">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ivory-300 text-espresso-900 md:hidden dark:border-espresso-700 dark:text-ivory-100"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-ivory-200 bg-ivory-50 px-4 py-4 md:hidden dark:border-espresso-800 dark:bg-espresso-950"
        >
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-base font-medium transition ${
                    isActive
                      ? "bg-ivory-200 text-espresso-950 dark:bg-espresso-800 dark:text-ivory-50"
                      : "text-espresso-800 hover:bg-ivory-100 dark:text-ivory-200 dark:hover:bg-espresso-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-ivory-200 pt-3 dark:border-espresso-800">
              <a
                href={CAFE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-espresso-800 dark:text-ivory-200"
              >
                <Instagram className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                @{CAFE_INFO.instagramHandle}
              </a>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-medium text-espresso-700 underline-offset-4 hover:underline dark:text-ivory-300"
              >
                {t.nav.admin}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
