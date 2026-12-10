import { useState } from "react";
import { AlertCircle, Check, Plus } from "lucide-react";
import type { Product } from "../../shared/types";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang, t } = useLanguage();
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const title = lang === "en" && product.name_en ? product.name_en : product.name;
  const desc =
    lang === "en" && product.description_en
      ? product.description_en
      : product.description;
  const allergens =
    lang === "en" && product.allergens_en ? product.allergens_en : product.allergens;

  const categoryLabel =
    t.menu.categories[product.category] ?? product.category;

  const handleAdd = () => {
    addItem(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-espresso-800 dark:bg-espresso-900">
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory-100 dark:bg-espresso-800">
        <img
          src={product.image_url}
          alt={title}
          loading="lazy"
          width={800}
          height={600}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ivory-50/95 px-3 py-1 text-xs font-semibold text-espresso-900 backdrop-blur-xs dark:bg-espresso-950/85 dark:text-ivory-100">
          {categoryLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-bold leading-snug text-espresso-900 dark:text-ivory-50">
            {title}
          </h3>
          <span className="shrink-0 rounded-lg bg-ivory-100 px-2.5 py-1 text-sm font-bold text-caramel-600 dark:bg-espresso-800 dark:text-caramel-500">
            {product.price} {t.common.currency}
          </span>
        </div>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-espresso-700 dark:text-ivory-300">
          {desc}
        </p>

        {allergens && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-espresso-700/90 dark:text-ivory-300/90">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-caramel-600" aria-hidden="true" />
            <span>
              <strong className="font-semibold">{t.menu.allergensLabel}:</strong>{" "}
              {allergens}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            justAdded
              ? "bg-sage-600 text-white"
              : "bg-espresso-900 text-ivory-50 hover:bg-espresso-800 dark:bg-caramel-600 dark:hover:bg-caramel-500"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              {t.menu.added}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.menu.addToCart}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
