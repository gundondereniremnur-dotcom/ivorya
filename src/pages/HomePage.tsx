import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Coffee, Croissant, Sparkles } from "lucide-react";
import type { Product } from "../../shared/types";
import { InstagramSection } from "../components/InstagramSection";
import { ProductCard } from "../components/ProductCard";
import { ReviewsSection } from "../components/ReviewsSection";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

export function HomePage() {
  const { t } = useLanguage();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProducts({ featured: true })
      .then((res) => setFeatured(res.products.slice(0, 4)))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO title={t.seo.homeTitle} description={t.seo.homeDesc} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ivory-100 dark:bg-espresso-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-caramel-600/30 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-caramel-600 dark:bg-espresso-900 dark:text-caramel-500">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.hero.badge}
            </span>
            <h1 className="font-serif text-4xl font-bold leading-[1.1] tracking-tight text-espresso-950 sm:text-5xl lg:text-6xl dark:text-ivory-50">
              {t.hero.title}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-espresso-700 sm:text-lg dark:text-ivory-300">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-espresso-900 px-7 py-3.5 text-sm font-semibold text-ivory-50 shadow-sm transition hover:bg-espresso-800 dark:bg-caramel-600 dark:hover:bg-caramel-500"
              >
                {t.hero.ctaMenu}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/reservation"
                className="inline-flex items-center gap-2 rounded-full border border-espresso-900/30 bg-white px-7 py-3.5 text-sm font-semibold text-espresso-900 transition hover:border-espresso-900 dark:border-espresso-700 dark:bg-espresso-900 dark:text-ivory-100 dark:hover:border-caramel-500"
              >
                <CalendarCheck className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                {t.hero.ctaReserve}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-ivory-200 bg-white p-2 shadow-xl dark:border-espresso-800 dark:bg-espresso-900">
              <img
                src="/images/hero-cafe.jpg"
                alt="Ivorya Cafe latte art, kruvasan ve kahvaltı masası"
                width={1280}
                height={720}
                fetchPriority="high"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Short Intro / Story */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.intro.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
              {t.intro.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-espresso-700 dark:text-ivory-300">
              {t.intro.body}
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-center shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory-100 text-caramel-600 dark:bg-espresso-800">
                <Coffee className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.intro.pill1Title}
              </h3>
              <p className="mt-1 text-sm text-espresso-700 dark:text-ivory-300">
                {t.intro.pill1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-center shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory-100 text-caramel-600 dark:bg-espresso-800">
                <Croissant className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.intro.pill2Title}
              </h3>
              <p className="mt-1 text-sm text-espresso-700 dark:text-ivory-300">
                {t.intro.pill2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-ivory-200 bg-white p-6 text-center shadow-xs dark:border-espresso-800 dark:bg-espresso-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory-100 text-caramel-600 dark:bg-espresso-800">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.intro.pill3Title}
              </h3>
              <p className="mt-1 text-sm text-espresso-700 dark:text-ivory-300">
                {t.intro.pill3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
                {t.featured.eyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl dark:text-ivory-50">
                {t.featured.title}
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-semibold text-caramel-600 hover:underline dark:text-caramel-500"
            >
              {t.featured.viewAll}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl bg-ivory-200 dark:bg-espresso-800"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews */}
      <ReviewsSection />

      {/* Instagram Gallery */}
      <InstagramSection />
    </>
  );
}
