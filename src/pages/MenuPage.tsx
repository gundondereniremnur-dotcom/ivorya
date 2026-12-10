import { useEffect, useMemo, useState } from "react";
import { Search, UtensilsCrossed } from "lucide-react";
import { PRODUCT_CATEGORIES } from "../../shared/constants";
import type { Product, ProductCategory } from "../../shared/types";
import { ProductCard } from "../components/ProductCard";
import { SEO } from "../components/SEO";
import { useLanguage } from "../context/LanguageContext";
import { api } from "../lib/api";

export function MenuPage() {
  const { t, lang } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProductCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    api
      .getProducts()
      .then((res) => setProducts(res.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.name,
        p.name_en,
        p.description,
        p.description_en,
        p.allergens,
        p.allergens_en,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, selectedCategory, searchQuery]);

  const categories: Array<"all" | ProductCategory> = [
    "all",
    ...PRODUCT_CATEGORIES,
  ];

  return (
    <>
      <SEO title={t.seo.menuTitle} description={t.seo.menuDesc} />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-600 dark:text-caramel-500">
              {t.menu.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-espresso-950 sm:text-5xl dark:text-ivory-50">
              {t.menu.title}
            </h1>
            <p className="mt-3 text-base text-espresso-700 dark:text-ivory-300">
              {t.menu.subtitle}
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label={lang === "tr" ? "Menü kategorileri" : "Menu categories"}
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-espresso-900 text-ivory-50 dark:bg-caramel-600"
                        : "border border-ivory-300 bg-white text-espresso-800 hover:border-caramel-600 dark:border-espresso-700 dark:bg-espresso-900 dark:text-ivory-200"
                    }`}
                  >
                    {t.menu.categories[cat]}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-700/60 dark:text-ivory-300/60"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.menu.searchPlaceholder}
                aria-label={t.menu.searchPlaceholder}
                className="w-full rounded-full border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-espresso-900 placeholder:text-espresso-700/60 dark:border-espresso-700 dark:bg-espresso-900 dark:text-ivory-100"
              />
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-88 animate-pulse rounded-2xl bg-ivory-200 dark:bg-espresso-800"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ivory-300 bg-white/80 px-6 py-16 text-center dark:border-espresso-700 dark:bg-espresso-900/60">
              <UtensilsCrossed
                className="h-10 w-10 text-caramel-600"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-serif text-2xl font-bold text-espresso-900 dark:text-ivory-50">
                {t.menu.emptyTitle}
              </h2>
              <p className="mt-2 text-sm text-espresso-700 dark:text-ivory-300">
                {t.menu.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
